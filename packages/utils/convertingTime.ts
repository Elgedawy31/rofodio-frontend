interface TimeConversionResult {
    time: string;
    dayIndex: number;
}

export const convertToUTC = (timeString: string, dayIndex: number): TimeConversionResult => {
    if (!timeString) return { time: '', dayIndex };

    const [hours, minutes] = timeString.split(':').map(Number);
    // Create a local date object
    const localDate = new Date();
    localDate.setHours(hours, minutes, 0, 0);

    // Convert to UTC
    let utcDate: Date = new Date(localDate.getTime());
    if (localDate.getTimezoneOffset() * 60000 < 0) {
        utcDate = new Date(localDate.getTime() + localDate.getTimezoneOffset() * 60000);
    } else if (localDate.getTimezoneOffset() * 60000 > 0) {
        utcDate = new Date(localDate.getTime() - localDate.getTimezoneOffset() * 60000);
    }

    let newDayIndex = dayIndex;
    if (utcDate.getDate() < localDate.getDate()) {
        newDayIndex = dayIndex === 0 ? 6 : dayIndex - 1;
    } else if (utcDate.getDate() > localDate.getDate()) {
        newDayIndex = dayIndex === 6 ? 0 : dayIndex + 1;
    }

    // Format UTC time
    const utcHours = localDate.getUTCHours();
    const utcMinutes = localDate.getUTCMinutes();
    const formattedTime = `${utcHours.toString().padStart(2, '0')}:${utcMinutes.toString().padStart(2, '0')}`;

    return { time: formattedTime, dayIndex: newDayIndex };
};

export const convertFromUTC = (timeString: string, dayIndex: number): TimeConversionResult => {
    if (!timeString) return { time: '', dayIndex };

    const [hours, minutes] = timeString.split(':').map(Number);

    // Create a UTC date object
    const localDate = new Date();
    localDate.setUTCHours(hours, minutes, 0, 0);

    // Convert to local time
    let utcDate: Date = new Date(localDate.getTime());
    if (localDate.getTimezoneOffset() * 60000 < 0) {
        utcDate = new Date(localDate.getTime() + localDate.getTimezoneOffset() * 60000);
    } else if (localDate.getTimezoneOffset() * 60000 > 0) {
        utcDate = new Date(localDate.getTime() - localDate.getTimezoneOffset() * 60000);
    }

    // Compare days to adjust dayIndex
    let newDayIndex = dayIndex;
    if (localDate.getDate() > utcDate.getDate()) {
        // Moved to the next day
        newDayIndex = dayIndex === 6 ? 0 : dayIndex + 1;
    } else if (localDate.getDate() < utcDate.getDate()) {
        // Moved to the previous day
        newDayIndex = dayIndex === 0 ? 6 : dayIndex - 1;
    }

    // Format local time
    const localHours = localDate.getHours();
    const localMinutes = localDate.getMinutes();
    const formattedTime = `${localHours.toString().padStart(2, '0')}:${localMinutes.toString().padStart(2, '0')}`;

    return { time: formattedTime, dayIndex: newDayIndex };
};