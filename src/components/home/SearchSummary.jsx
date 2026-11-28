import Icon from "../common/Icon";

/* SearchSummary — "3 results for “jazz”" above the grid of the home page, with a Clear button. */
function SearchSummary({ text, count, onClear }) {
  return (
    <div className="search-summary" role="status">
      <p>
        <strong>{count}</strong> {count === 1 ? "result" : "results"} for <em>“{text}”</em>
      </p>
      <button type="button" className="filter-pill" onClick={onClear}>
        <Icon name="x" size={12}></Icon> Clear search
      </button>
    </div>
  );
}

export default SearchSummary;
