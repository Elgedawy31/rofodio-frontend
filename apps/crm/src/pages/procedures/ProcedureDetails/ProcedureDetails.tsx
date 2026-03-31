import { memo } from 'react';
import { Card, CardBody, CardHeader } from "@heroui/react";

const ProcedureDetails = memo(() => {
  return (
    <Card shadow="sm">
      <CardHeader className="flex gap-3">
        <div>
          <p className="text-lg font-semibold">Procedure Details</p>
          <p className="text-small text-default-500">Procedure details information</p>
        </div>
      </CardHeader>
      <CardBody>
        {/* Add your edit form here */}
        <div className="space-y-4">
          <p>Procedure details goes here...</p>
        </div>
      </CardBody>
    </Card>
  );
});

ProcedureDetails.displayName = 'ProcedureDetails';

export default ProcedureDetails;

