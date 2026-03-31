import React, { useState } from "react";
import { Card, CardBody } from "@heroui/react";
import UniPagination, {
  PaginationMeta,
} from "@rofodio/ui/uni-pagination";

// Dummy data to simulate backend response
const generateDummyData = (page: number, limit: number) => {
  const totalDocs = 100;
  const totalPages = Math.ceil(totalDocs / limit);

  const paginationMeta: PaginationMeta = {
    currentPage: page,
    limit,
    totalDocs,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };

  // Generate dummy items for current page
  const items = Array.from(
    { length: Math.min(limit, totalDocs - (page - 1) * limit) },
    (_, i) => ({
      id: (page - 1) * limit + i + 1,
      name: `Item ${(page - 1) * limit + i + 1}`,
    })
  );

  return { paginationMeta, items };
};

function PaginationUsage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const { paginationMeta, items } = generateDummyData(page, limit);

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    // fetch data
  };

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
    // fetch data
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardBody>
          <h2 className="text-xl font-bold mb-4">Pagination Example</h2>

          {/* Items List */}
          <div className="space-y-2 mb-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-lg border border-default-200 bg-default-50"
              >
                {item.name}
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          <UniPagination
            paginationMeta={paginationMeta}
            onPageChange={handlePageChange}
            onLimitChange={handleLimitChange}
            showLimitControl={true}
            className="justify-between"
          />
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <h2 className="text-xl font-bold mb-4">Current State</h2>
          <pre className="bg-default-50 p-4 rounded-lg overflow-auto">
            {JSON.stringify(
              {
                currentPage: page,
                itemsPerPage: limit,
                totalItems: paginationMeta.totalDocs,
                totalPages: paginationMeta.totalPages,
                currentItems: items.length,
              },
              null,
              2
            )}
          </pre>
        </CardBody>
      </Card>
    </div>
  );
}

export default PaginationUsage;
