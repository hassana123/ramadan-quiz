// The moods, subjects and topics for a <SelectField>.
export function TopicOptions({ groups }) {
  return (
    <>
      <option value="">All questions</option>
      {groups.map(({ title, topics }) => (
        <optgroup key={title} label={title}>
          {topics.map(({ id, name, count }) => (
            <option key={id} value={id}>
              {name} ({count})
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}
