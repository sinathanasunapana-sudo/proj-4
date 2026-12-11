import { useState, useEffect } from 'react';
import { FiSearch, FiX } from 'react-icons/fi';

export default function SearchBar({
  initialValue = '',
  placeholder = 'Search articles, topics, tags, or authors...',
  onSearch,
  onClear,
  submitLabel = 'Search',
}) {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch?.(value.trim());
  };

  const handleClear = () => {
    setValue('');
    onClear?.();
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit} role="search">
      <FiSearch style={{ color: 'var(--text-muted)', flexShrink: 0 }} aria-hidden="true" />
      <input
        type="text"
        className="search-bar-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search blog posts"
      />
      {value && (
        <button
          type="button"
          className="search-clear-btn"
          onClick={handleClear}
          aria-label="Clear search"
          title="Clear search"
        >
          <FiX size={15} />
        </button>
      )}
      <button type="submit" className="btn btn-primary btn-sm">
        {submitLabel}
      </button>
    </form>
  );
}
