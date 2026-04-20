function RulesPage() {
  return (
    <section className="card">
      <h2>Rules</h2>
      <ul className="simple-list">
        <li>Each row must contain every number exactly once.</li>
        <li>Each column must contain every number exactly once.</li>
        <li>Each sub-grid must contain every number exactly once.</li>
        <li>Easy mode uses a 6x6 board with 2x3 sub-grids.</li>
        <li>Normal mode uses a 9x9 board with 3x3 sub-grids.</li>
      </ul>

      <h3>Credits</h3>
      <p>Made by David Wang</p>
      <p>GitHub: <a href="https://github.com/CoolProgramming" target="_blank" rel="noreferrer">CoolProgramming</a></p>
      <p>LinkedIn: <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">linkedin.com</a></p>
      <p>Email: <a href="mailto:example@example.com">example@example.com</a></p>
    </section>
  );
}

export default RulesPage;
