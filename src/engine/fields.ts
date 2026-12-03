export type FieldId = "tech" | "med" | "biz" | "hum" | "lang";

export interface Field {
  id: FieldId;
  name: string;
  examples: string;
  /** Studienkolleg course for universities. */
  uniCourse: string;
  /** Courses that lead to a university of applied sciences (HAW/FH). University courses also qualify. */
  hawCourses: string[];
}

export const FIELDS: Field[] = [
  { id: "tech", name: "Engineering, CS, maths, sciences", examples: "Mechanical, Informatik, Physics", uniCourse: "T", hawCourses: ["T", "TI"] },
  { id: "med", name: "Medicine, biology, pharmacy", examples: "Biology, Pharmacy, Medicine", uniCourse: "M", hawCourses: ["M"] },
  { id: "biz", name: "Business, economics, social sciences", examples: "BWL, Economics, Politics", uniCourse: "W", hawCourses: ["W", "WW"] },
  { id: "hum", name: "Humanities, German studies", examples: "History, Philosophy, Germanistik", uniCourse: "G", hawCourses: ["G"] },
  { id: "lang", name: "Languages", examples: "English studies, Linguistics", uniCourse: "S", hawCourses: ["S"] },
];

export const fieldById = (id: FieldId) => FIELDS.find((f) => f.id === id)!;
