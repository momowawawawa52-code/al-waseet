(() => {
"use strict";
const makes={
"مرسيدس بنز":["A-Class","C-Class","E-Class","S-Class","CLA","GLA","GLB","GLC","GLE","GLS","G-Class","Actros","Atego","Axor","Sprinter"],
"BMW":["Series 1","Series 2","Series 3","Series 4","Series 5","Series 7","X1","X3","X5","X6","X7"],
"هوندا":["City","Civic","Accord","HR-V","CR-V"],
"هيونداي":["i10","i20","Accent","Elantra","Sonata","Tucson","Santa Fe","Creta","Venue","HD65","HD72","HD78","Mighty"],
"تويوتا":["Yaris","Corolla","Camry","C-HR","RAV4","Fortuner","Rush","Hilux","Hiace","Dyna"],
"نيسان":["Sunny","Sentra","Qashqai","Juke","X-Trail","Patrol","Navara","Urvan"],
"كيا":["Picanto","Rio","Cerato","K5","Sportage","Sorento","Seltos","K2500","Bongo"],
"شيفروليه":["Aveo","Optra","Cruze","Malibu","Captiva","Equinox","N-Series"],
"رينو":["Logan","Sandero","Megane","Duster","Kadjar","Captur","Master"],
"سكودا":["Fabia","Octavia","Superb","Karoq","Kodiaq","Kamiq"],
"فولكس فاجن":["Golf","Passat","Jetta","Tiguan","T-Roc","Polo","Crafter","Transporter"],
"ميتسوبيشي":["Attrage","Lancer","Eclipse Cross","ASX","Outlander","Pajero","Canter","Fuso"],
"سوزوكي":["Alto","Swift","Dzire","Ciaz","Baleno","Vitara","Jimny","Carry"],
"بيجو":["208","301","308","408","2008","3008","5008","Boxer"],
"فيات":["500","Tipo","Panda","500X","Doblo","Ducato"],
"أوبل":["Corsa","Astra","Insignia","Crossland","Grandland"],
"جيلي":["Emgrand","Coolray","Geometry C","Okavango"],
"شيري":["Arrizo 5","Arrizo 6","Tiggo 4","Tiggo 7","Tiggo 8"],
"MG":["MG 3","MG 5","MG 6","ZS","HS","RX5"],
"بايك":["U5 Plus","X35","X55","X7"],
"جاك":["J7","JS2","JS3","JS4","JS6","N-Series"],
"بروتون":["Saga","Persona","X50","X70"],
"إيسوزو":["D-Max","N-Series","F-Series"],
"فاو":["Tiger V","J6P","JH6"],
"دونج فينج":["Captain","K-Series","Rich"],
"سكانيا":["P-Series","G-Series","R-Series"],
"فولفو":["FH","FM","FE","FL"],
"مان":["TGS","TGX","TGL","TGM"],
"DAF":["LF","CF","XF"],
"أخرى":["موديل آخر"]
};
const truckClasses=["نقل خفيف","نقل متوسط","نقل ثقيل","رأس قاطرة","قلاب","نقل مبرد","سطحة","ناقلة سيارات","صهريج","نقل مخلفات"];
const busClasses=["ميكروباص","ميني باص","أتوبيس سياحي","أتوبيس نقل عام","أتوبيس مدارس","أتوبيس شركات"];
const equipmentTypes=["رافعة شوكية","ونش","لودر","حفار","جرار","مقطورة","نصف مقطورة","معدة مناولة","معدة سحب"];
const years=Array.from({length:new Date().getFullYear()-1979},(_,i)=>String(new Date().getFullYear()-i));
window.KOM_VEHICLE_CATALOG=Object.freeze({makes,truckClasses,busClasses,equipmentTypes,years});
})();