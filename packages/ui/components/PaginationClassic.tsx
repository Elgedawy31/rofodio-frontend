import React from 'react';

function PaginationClassic({ totalNumber, onNextPage, onPreviousPage, hasNextPage, hasPreviousPage, loading, currentPageRange }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
      <nav className="mb-4 sm:mb-0 sm:order-1" role="navigation" aria-label="Navigation">
        <ul className="flex justify-center">
          <li className="ml-3 first:ml-0">
            <button
              className={`btn ${!hasPreviousPage || loading ? 'text-gray-300' : 'hover:bg-gray-200'}`}
              onClick={onPreviousPage}
              disabled={!hasPreviousPage || loading}
            >
              &lt;- Previous
            </button>
          </li>
          <li className="ml-3 first:ml-0">
            <button
              className={`btn ${!hasNextPage || loading ? 'text-gray-300' : 'hover:bg-gray-200'}`}
              onClick={onNextPage}
              disabled={!hasNextPage || loading}
            >
              Next -&gt;
            </button>
          </li>
        </ul>
      </nav>
      <div className="text-sm text-gray-500 text-center sm:text-left">
        Showing {currentPageRange.start} to {currentPageRange.end} of {totalNumber} results
      </div>
    </div>
  );
}

export default PaginationClassic;
