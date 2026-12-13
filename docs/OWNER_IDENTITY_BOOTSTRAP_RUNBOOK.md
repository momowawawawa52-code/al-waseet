# إجراء تثبيت هوية مالك منصة كوم — تشغيل يدوي مضبوط

الحالة: دليل تحضيري فقط. لا يحتوي UUID حقيقيًا ولا ينفذ أي إجراء تلقائيًا.

## لماذا توجد خطوتان؟

- الترحيل `202612120006_owner_identity_lock.sql` ينشئ جدول هوية المالك الخاص ويغلقه أمام أدوار التطبيق، لكنه **لا يغيّر بعدُ** فحص المدير الحالي؛ لذلك تظل لوحة الإدارة الحالية متاحة.
- الترحيلات `202612120007` إلى `202612120009` تُطبق بعد ذلك بصورة عادية.
- يجب تسجيل هوية المالك يدويًا بعد التحقق المستقل من حسابه.
- الترحيل `202612130001_finalize_owner_identity_lock.sql` هو وحده الذي يستبدل فحص المدير القديم بفحص هوية المالك الثابتة.
- إذا لم توجد هوية مالك صحيحة، يتوقف الترحيل النهائي برسالة واضحة قبل تغيير دالة الصلاحيات؛ لا يُقفل وصول المدير الحالي.

## التسلسل المطلوب — في بيئة اختبار أولًا

1. خذ نسخة احتياطية قابلة للاستعادة، وصدّر تعريفات الدوال والسياسات الحالية.
2. طبّق الترحيلات `004` إلى `009` على بيئة اختبار منفصلة.
3. افتح Supabase Dashboard للمشروع الصحيح، ثم Authentication → Users.
4. تحقق يدويًا من الحساب الذي يخص مالك المنصة فعلًا، وتأكد من UUID من سجل المستخدم الصحيح. لا تعتمد على الاسم الظاهر وحده ولا تستنتج الحساب من عدد حسابات admin.
5. في SQL Editor، نفّذ كتلة bootstrap التالية بعد استبدال النص النائب بالـ UUID الذي تحقق منه المالك بنفسه. لا تحفظ UUID في Git أو مستند عام أو سجل الاستمرارية.
6. تحقق من وجود صف واحد فقط في جدول هوية المالك، وأنه يشير إلى حساب المالك المقصود ودوره `admin`.
7. أعد تشغيل مسار تطبيق migrations لتطبيق `202612130001_finalize_owner_identity_lock.sql`. يجب أن ينجح فحص ما قبل التنفيذ.
8. اختبر دخول المالك وRPC `public.is_kom_platform_owner()`، ثم اختبر رفض حساب admin غير المربوط بالهوية، والموظف، والعضو، والمجهول.
9. لا تنقل الإجراء إلى الإنتاج إلا بعد نجاح الاختبار المستقل وموافقة صريحة منفصلة.

## التحقق من سجل migrations بين المرحلتين

عند تطبيق migrations عبر Supabase CLI:

1. راجع أولًا `supabase db push --dry-run` وتأكد من المشروع المرتبط.
2. شغّل `supabase db push`. إذا وصل إلى `202612130001` قبل bootstrap، فمن المتوقع أن يتوقف برسالة preflight؛ هذا فشل مقصود وآمن.
3. نفّذ `supabase migration list` وتأكد أن `202612120004` إلى `202612120009` مسجلة كمطبقة، وأن `202612130001` ما زالت pending.
4. إذا لم يظهر هذا الوضع بالضبط، **توقف** ولا تنفذ bootstrap ولا تستخدم `migration repair`؛ افحص حالة المشروع وسجل الترحيلات أولًا.
5. بعد نجاح bootstrap اليدوي والتحقق من صف الهوية، أعد `supabase db push` لتطبيق `202612130001` فقط.

لا تعتمد على افتراض أن كل إصدارات CLI تتعامل مع فشل migration بالطريقة نفسها؛ سجل migrations الفعلي هو معيار المتابعة. لا تنفذ SQL يدويًا لتعويض migration مفقودة ولا تعدّل جدول سجل migrations مباشرة.

## كتلة bootstrap اليدوية

شغّلها بصلاحية قاعدة بيانات إدارية موثوقة داخل SQL Editor فقط، بعد استبدال `REPLACE_WITH_VERIFIED_OWNER_AUTH_USER_UUID`:

```sql
begin;

do $kom_owner_bootstrap$
declare
  v_owner_user_id uuid := 'REPLACE_WITH_VERIFIED_OWNER_AUTH_USER_UUID'::uuid;
  v_profile_role text;
begin
  if to_regclass('private.kom_platform_owner_identity') is null then
    raise exception 'Owner identity table is missing; apply migration 006 first';
  end if;

  if exists (select 1 from private.kom_platform_owner_identity) then
    raise exception 'Owner identity is already populated; stop and investigate';
  end if;

  select p.role
    into v_profile_role
  from auth.users u
  join public.profiles p on p.id = u.id
  where u.id = v_owner_user_id;

  if v_profile_role is distinct from 'admin' then
    raise exception 'Verified owner must exist in auth.users and have profile role admin';
  end if;

  insert into private.kom_platform_owner_identity(singleton, owner_user_id)
  values (true, v_owner_user_id);
end
$kom_owner_bootstrap$;

commit;
```

بعد التنفيذ، افحص الصف عبر SQL Editor بصلاحية إدارية:

```sql
select oi.singleton, oi.owner_user_id, p.role, oi.created_at
from private.kom_platform_owner_identity oi
join public.profiles p on p.id = oi.owner_user_id;
```

لا تعرض نتيجة الاستعلام أو UUID في واجهة عامة أو سجل GitHub. إذا كان الحساب غير صحيح، لا تحاول تعديل الصف عشوائيًا؛ أوقف الخطوات وارجع إلى خطة الاسترجاع.

بعد تفعيل الترحيل النهائي، يمنع حارس الملف الشخصي تغيير دور حساب المالك المعين من `admin`، حتى لا يؤدي خطأ إداري إلى فقدان صلاحيات المالك. وتظل تغييرات أدوار الحسابات الأخرى محصورة في المالك المعين.\n\n## سلوك الفشل المقصود

إذا شُغّل `202612130001` قبل bootstrap، فسيفشل الترحيل عمدًا برسالة تطلب إجراء bootstrap. يظل فحص المدير القديم فعالًا لأن استبدال الدالة يحدث بعد فحص ما قبل التنفيذ. أكمل bootstrap بعد التحقق، ثم أعد محاولة الترحيل النهائي.

## ممنوعات

- لا تضع UUID المالك الحقيقي في migration أو ملف مستودع عام.
- لا تنفذ bootstrap من المتصفح أو Edge Function أو `service_role`.
- لا تمنح أدوار التطبيق INSERT أو UPDATE على جدول الهوية.
- لا تطبق الإجراء على مشروع `manasakom` الحي دون نسخة احتياطية قابلة للاستعادة، تجربة منفصلة، وموافقة صريحة.
- لا تخلط مشروع `al-waseet` القديم ببيئة اختبار لهذه التغييرات.
