import { FIELDS } from "../../engine/fields";
import { GERMAN_LEVELS, SavedState } from "../../savedState";
import { ChoiceList } from "../ChoiceList";

interface Props {
  state: SavedState;
  update: (patch: Partial<SavedState>) => void;
}

export function StudyStep({ state, update }: Props) {
  return (
    <section className="step">
      <h2><span className="step-no">2</span> What you want to study</h2>
      <ChoiceList
        legend="Subject area"
        value={state.field}
        onChange={(field) => update({ field })}
        options={FIELDS.map((f) => ({ value: f.id, label: f.name, detail: f.examples, tag: `${f.uniCourse} course` }))}
      />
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
    </section>
  );
}
