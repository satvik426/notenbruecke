import { EnglishProof, ItalianLevel } from "../../engine/abroad";
import { FIELDS } from "../../engine/fields";
import { FrenchLevel } from "../../engine/france";
import { gradesAsked, TopGrades } from "../../engine/netherlands";
import { GERMAN_LEVELS, SavedState } from "../../savedState";
import { ChoiceList } from "../ChoiceList";

interface Props {
  state: SavedState;
  update: (patch: Partial<SavedState>) => void;
}

const ENGLISH_OPTIONS: { value: EnglishProof; label: string }[] = [
  { value: "none", label: "No proof yet" },
  { value: "school", label: "Studied in English" },
  { value: "b2", label: "IELTS 5.5 or other B2" },
  { value: "ielts6", label: "IELTS 6.0" },
  { value: "ielts65", label: "IELTS 6.5+" },
];

const ITALIAN_OPTIONS: { value: ItalianLevel; label: string }[] = [
  { value: "none", label: "None yet" },
  { value: "B1", label: "B1" },
  { value: "B2", label: "B2 or above" },
];

const FRENCH_OPTIONS: { value: FrenchLevel; label: string }[] = [
  { value: "none", label: "None or A1 to A2" },
  { value: "B1", label: "B1" },
  { value: "B2", label: "B2 or above" },
];

const TOP_GRADE_OPTIONS: { value: TopGrades; label: string }[] = [
  { value: "unsure", label: "Not sure" },
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
];

export function StudyStep({ state, update }: Props) {
  const germany = state.country === "de";
  const grades = state.country === "nl" ? gradesAsked(state.board) : null;
  return (
    <section className="step">
      <h2><span className="step-no">2</span> What you want to study</h2>
      <ChoiceList
        legend="Subject area"
        value={state.field}
        onChange={(field) => update({ field })}
        options={FIELDS.map((f) => ({ value: f.id, label: f.name, detail: f.examples, tag: germany ? `${f.uniCourse} course` : undefined }))}
      />

      {germany ? (
        <>
          <ChoiceList
            legend="German level"
            layout="chips"
            value={state.german}
            onChange={(german) => update({ german })}
            options={GERMAN_LEVELS.map((l) => ({ value: l, label: l === "none" ? "None yet" : l }))}
          />
          <label className="check">
            <input type="checkbox" checked={state.jeeAdvanced} onChange={(e) => update({ jeeAdvanced: e.target.checked })} />
            I passed JEE Advanced
          </label>
          <label className="check">
            <input type="checkbox" checked={state.oneYearDone} onChange={(e) => update({ oneYearDone: e.target.checked })} />
            I finished two semesters of a Bachelor's in India
          </label>
          {state.oneYearDone && (
            <div className="reveal">
              <ChoiceList
                legend="Field of that Bachelor's"
                value={state.oneYearField}
                onChange={(oneYearField) => update({ oneYearField })}
                options={FIELDS.map((f) => ({ value: f.id, label: f.name }))}
              />
            </div>
          )}
        </>
      ) : (
        <>
          {state.country === "at" && (
            <ChoiceList legend="German level" layout="chips" value={state.german}
              onChange={(german) => update({ german })} options={GERMAN_LEVELS.map((l) => ({ value: l, label: l === "none" ? "None yet" : l }))} />
          )}
          {state.country !== "at" && <ChoiceList legend="English" layout="chips" value={state.english}
            onChange={(english) => update({ english })} options={ENGLISH_OPTIONS} />}
          {state.country === "it" && (
            <ChoiceList legend="Italian" layout="chips" value={state.italian}
              onChange={(italian) => update({ italian })} options={ITALIAN_OPTIONS} />
          )}
          {state.country === "fr" && (
            <ChoiceList legend="French" layout="chips" value={state.french}
              onChange={(french) => update({ french })} options={FRENCH_OPTIONS} />
          )}
          {grades && (
            <>
              <ChoiceList legend={`Five subjects graded ${grades} on your marksheet?`} layout="chips" value={state.topGrades}
                onChange={(topGrades) => update({ topGrades })} options={TOP_GRADE_OPTIONS} />
              <p className="hint">Dutch research universities read the letter grades, not the percentages. Leave out physical education and similar subjects.</p>
            </>
          )}
        </>
      )}
    </section>
  );
}
