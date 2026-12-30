import { CountryId } from "./countries";

/** When each country's rules were last compared with the official pages. Update the date with the rules. */
const CHECKED_ON: Record<CountryId, string> = {
  de: "24 December 2026",
  lt: "24 December 2026",
  it: "24 December 2026",
  ie: "30 December 2026",
  fr: "30 December 2026",
  nl: "30 December 2026",
  pl: "30 December 2026",
  at: "30 December 2026",
  hu: "30 December 2026",
  se: "30 December 2026",
  fi: "30 December 2026",
};

export const checkedOn = (country: CountryId) => CHECKED_ON[country];

export const SOURCES = [
  { label: "APS India: update on undergraduate eligibility (23 Feb 2026)", url: "https://aps-india.de/news/" },
  { label: "APS India: FAQ", url: "https://aps-india.de/faqs/" },
  { label: "APS India: JEE procedure leaflet (April 2023)", url: "https://aps-india.de/wp-content/uploads/2023/05/Leaflet-JEE_English-1.pdf" },
  { label: "DAAD India: Bachelor studies", url: "https://www.daad.in/en/study-research-in-germany/studying-in-germany/bachelor-studies/" },
  { label: "KMK agreement on overall grades of foreign certificates (Bavarian formula)", url: "https://www.hsbi.de/media/hochschulverwaltung/dezernat-vi/hochschuluebersetzerin/information-on-converting-grades-of-certificates-issued-abroad.pdf" },
  { label: "Consortium of German Studienkollegs: register", url: "https://www.studienkollegs.de/Studienkollegs.html" },
  { label: "anabin (ZAB database)", url: "https://anabin.kmk.org" },
];

export const SOURCES_LT = [
  { label: "SKVC: country-specific documents (India)", url: "https://www.skvc.lt/default/en/apply/country_specific" },
  { label: "SKVC: grade conversion", url: "https://skvc.lrv.lt/en/qualification-recognition/apply-for-recognition/grades-conversion/" },
  { label: "KTU: Bachelor's admissions for international students", url: "https://admissions.ktu.edu/bachelor/" },
  { label: "VILNIUS TECH: country-specific requirements", url: "https://vilniustech.lt/en/international-students/full-time-students/country-specific-requirements/" },
  { label: "LAMA BPO: applying to university", url: "https://lamabpo.lt/en/bachelors-studies/applying-to-university-college/" },
];

export const SOURCES_IT = [
  { label: "MUR: procedures for international students, 2026/27 and 2027/28", url: "https://portale.units.it/sites/default/files/2026-05/Circolare%202026-2027%20studenti_internazionali_EN_0.pdf" },
  { label: "CIMEA: academic recognition", url: "https://www.cimea.it/EN/pagina-riconoscimento-accademico" },
  { label: "Consulate General of Italy in Mumbai: Declaration of Value checklist", url: "https://consmumbai.esteri.it/wp-content/uploads/2026/06/Checklist_dov_mumbai-for-study-purposes-2026-2027-vers-05-06-2026.pdf" },
  { label: "Universitaly", url: "https://www.universitaly.it" },
];

export const SOURCES_IE = [
  { label: "University of Galway: India", url: "https://universityofgalway.ie/global-galway/studyinireland/yourcountry/india/" },
  { label: "University of Galway: English requirements", url: "https://universityofgalway.ie/global-galway/studyinireland/entryrequirements/" },
  { label: "University of Limerick: India", url: "https://www.ul.ie/courses/india" },
  { label: "Maynooth University: India", url: "https://www.maynoothuniversity.ie/study-maynooth/how-apply/international-applicants/ug-india" },
  { label: "TU Dublin: Africa, Middle East, India", url: "https://www.tudublin.ie/study/international/how-to-apply/entry-requirements/undergraduate-entry-requirements/africa-middle-east-india/" },
  { label: "University College Dublin: India", url: "https://www.ucd.ie/global/study-at-ucd/undergraduate/entryrequirements/india/" },
  { label: "University College Cork: India", url: "https://www.ucc.ie/en/study/comparison/undergrad/africa-me-india/india/" },
  { label: "Dublin City University: international undergraduate admissions", url: "https://www.dcu.ie/registry/international-undergraduate-admissions" },
  { label: "Trinity College Dublin: India", url: "https://www.tcd.ie/study/country/india/index.php" },
];

export const SOURCES_FR = [
  { label: "Campus France India: application and admission procedure", url: "https://www.inde.campusfrance.org/application-and-admission-procedure" },
  { label: "Campus France India: Études en France calendar", url: "https://www.inde.campusfrance.org/etudes-en-france-studying-in-france-procedure-calendar" },
  { label: "Campus France India: do I need French?", url: "https://www.inde.campusfrance.org/faq/do-i-need-to-know-french-to-study-in-france" },
  { label: "Ministry of Higher Education: admission request 2027/28 (in French)", url: "https://www.enseignementsup-recherche.gouv.fr/fr/dossier-blanc-demande-d-admission-prealable-dap-pour-une-premiere-inscription-dans-une-universite-46452" },
];

export const SOURCES_NL = [
  { label: "Nuffic: level of diplomas, India", url: "https://www.nuffic.nl/en/education-systems/india/level-of-diplomas" },
  { label: "Maastricht University: diplomas equivalent to VWO, 2027/28", url: "https://www.maastrichtuniversity.nl/non-Dutch-diplomas-equivalent-VWO" },
  { label: "Radboud University: country-specific diploma requirements", url: "https://www.ru.nl/en/education/application-and-admission/application-procedure-bachelors/applying-with-an-international-previous-education/non-dutch-diploma-requirements" },
  { label: "TU Delft: specific diploma requirements", url: "https://www.tudelft.nl/en/education/admission-and-application/bsc-international-diploma/admission-requirements/specific-diploma-requirements" },
  { label: "CBSE: grading system", url: "https://www.cbse.gov.in/cbsenew/correction/grading.pdf" },
  { label: "Study in NL: how to apply", url: "https://www.studyinnl.org/plan-your-stay/how-to-apply" },
  { label: "Saxion: admission and English requirements", url: "https://www.saxion.edu/studying-in-the-netherlands/application/admission-and-entry-requirements" },
];

export const SOURCES_PL = [
  { label: "NAWA: recognition of secondary school certificates", url: "https://nawa.gov.pl/en/recognition/how-to-obtain-a-recognition-statement/secondary-school-certificate/" },
  { label: "NAWA: certificates that give access to studies, by country", url: "https://nawa.gov.pl/images/Uznawalnosc/Dokumenty-uprawniajace-do-ubiegania-sie-o-przyjecie-na-studia_informacja-NAWA_24.06.2025.pdf" },
  { label: "Journal of Laws 2025, item 1045: accepted language documents (in Polish)", url: "https://eli.gov.pl/api/acts/DU/2025/1045/text/O/D20251045.pdf" },
  { label: "Study in Poland: requirements for foreign applicants", url: "https://gov.studyinpoland.pl/en/how-to-apply/124-requirements-for-foreign-applicants" },
  { label: "Wrocław University of Science and Technology: Bachelor admissions", url: "https://rekrutacja.pwr.edu.pl/en/for-foreigners/fee-paying-basis-of-studies-and-scholarship-holders/admission/bachelor-studies/" },
];

export const SOURCES_AT = [
  { label: "University of Vienna: competence check and rules for India", url: "https://studieren.univie.ac.at/en/applying-for-a-programme/international-students/country-specific-requirements-for-admission/competence-check-at-vfs-education-services" },
  { label: "University of Graz: general university entrance qualification", url: "https://internationale-studierende.uni-graz.at/en/application-bachelor-diploma-studies/allgemeine-universitaetsreife-bachelorzulassung/" },
  { label: "University of Graz: competency check", url: "https://internationale-studierende.uni-graz.at/en/application-bachelor-diploma-studies/competency-check-bachelor/" },
  { label: "TU Graz: Bachelor's with a foreign certificate (in German)", url: "https://www.tugraz.at/studium/studieren-an-der-tu-graz/studieninteressierte/zulassung/bachelorstudium-mit-internationaler-hochschulzugangsberechtigung" },
  { label: "TU Wien: entrance exam and German skills", url: "https://www.tuwien.at/en/studies/admission/bachelors-programmes/entrance-exam" },
];

export const SOURCES_HU = [
  { label: "University of Pécs: accepted school certificates, by country", url: "https://international.pte.hu/sites/international.pte.hu/files/2025-10/general-admission-diploma-requirements_1.pdf" },
  { label: "Stipendium Hungaricum: application portal and deadline notice", url: "https://apply.stipendiumhungaricum.hu/" },
  { label: "Stipendium Hungaricum: call for applications 2027/28", url: "https://stipendiumhungaricum.hu/wp-content/uploads/2026/12/BA_MA_OTM_Call_for_Applications_2027_28.pdf" },
  { label: "UGC: public notice for the previous round", url: "https://www.ugc.gov.in/pdfnews/5130869_Public-Notice-Stipendium-Scholarship.pdf" },
  { label: "University of Debrecen: application and admission", url: "https://edu.unideb.hu/p/application-and-admission" },
  { label: "Corvinus University: admission requirements", url: "https://www.uni-corvinus.hu/post/landing-page/application/admissions-requirements/?lang=en" },
  { label: "BME: Computer Science Engineering entry requirements", url: "https://apply.stipendiumhungaricum.hu/courses/course/321-bsc-computer-science-engineering" },
];

export const SOURCES_SE = [
  { label: "Universityadmissions.se: India, Bachelor's", url: "https://www.universityadmissions.se/en/apply-to-bachelors/provide-application-documents-bachelors/country-instructions/india/" },
  { label: "Universityadmissions.se: English requirements", url: "https://www.universityadmissions.se/en/entry-requirements/english-language-requirements/" },
  { label: "Universityadmissions.se: autumn semester dates", url: "https://www.universityadmissions.se/en/key-dates-and-deadlines/autumn-semester-dates/" },
  { label: "UHR: Higher Secondary Certificate (Standard XII)", url: "https://www.uhr.se/en/start/recognition-of-foreign-qualifications/qualifications-assessment-tool/india/higher-secondary-certificate-standard-xii--63/" },
];

export const SOURCES_FI = [
  { label: "Studyinfo: joint application to higher education", url: "https://opintopolku.fi/konfo/en/sivu/how-to-apply-in-joint-application-to-higher-education" },
  { label: "UASinfo: International UAS Exam, spring 2027", url: "https://www.uasinfo.fi/international-uas-exam/" },
  { label: "UASinfo: language requirements", url: "https://www.uasinfo.fi/language-requirements/" },
  { label: "Jamk: certificates that give eligibility, by country", url: "https://www.jamk.fi/en/apply-to-jamk/how-to-apply/joint-application-for-bachelors-degrees/required-study-certificates-of-eligibility-by-country" },
  { label: "Turku UAS: separate applications", url: "https://www.turkuamk.fi/en/education/guide-for-applicants/separate-applications/" },
  { label: "Arcada: admission criteria 2027", url: "https://opintopolku.fi/konfo/en/hakukohde/1.2.246.562.20.00000000000000094906/valintaperuste" },
];

/** Source lists in the order the country picker uses. */
export const SOURCES_BY_COUNTRY: Record<CountryId, { label: string; url: string }[]> = {
  de: SOURCES, ie: SOURCES_IE, fr: SOURCES_FR, nl: SOURCES_NL, it: SOURCES_IT, pl: SOURCES_PL, lt: SOURCES_LT,
  at: SOURCES_AT, hu: SOURCES_HU, se: SOURCES_SE, fi: SOURCES_FI,
};
