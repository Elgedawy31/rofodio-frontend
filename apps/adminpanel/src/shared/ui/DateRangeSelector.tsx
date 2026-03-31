import { DateRangePicker } from '@heroui/react';

type DateRangeSelectorProps = {
  onChange?: (range: { startDate: string; endDate: string }) => void;
};

const DateRangeSelector: React.FC<DateRangeSelectorProps> = ({ onChange }) => {
  const handleChange = (value: any | null) => {
    if (onChange && value) {
      onChange({
        startDate: value.start.toString(),
        endDate: value.end.toString(),
      });
    }
  };

  return (
    <div className="w-fit">
      <DateRangePicker onChange={handleChange} labelPlacement="outside" />
    </div>
  );
};

export default DateRangeSelector;
