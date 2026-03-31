import * as yup from "yup";

interface DateObject {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
}

function compareDates(date1: DateObject, date2: DateObject): number {
    if (date1.year !== date2.year) return date1.year - date2.year;
    if (date1.month !== date2.month) return date1.month - date2.month;
    if (date1.day !== date2.day) return date1.day - date2.day;
    if (date1.hour !== date2.hour) return date1.hour - date2.hour;
    if (date1.minute !== date2.minute) return date1.minute - date2.minute;
    return date1.second - date2.second;
}

export const taskValidationSchema = yup.object({
    title: yup.string().required('This Field Required'),
    description: yup.string().required('This Field Required'),
    type: yup.string(),
    startDate: yup.object().shape({
        year: yup.number().required(),
        month: yup.number().required(),
        day: yup.number().required(),
        hour: yup.number().required(),
        minute: yup.number().required(),
        second: yup.number().required(),
    }).nullable(),
    deadline: yup.object().shape({
        year: yup.number().required(),
        month: yup.number().required(),
        day: yup.number().required(),
        hour: yup.number().required(),
        minute: yup.number().required(),
        second: yup.number().required(),
    }).nullable().test(
        'is-after-start-date',
        "Deadline can't be before the start date",
        function (deadline) {
            const { startDate } = this.parent;
            if (startDate && deadline) {
                return compareDates(deadline, startDate) >= 0;
            }
            return true;
        }
    ),
});

export const noticesValidationSchema = yup.object({
    content: yup.string().required('This Field Required'),
});

export const subtaskValidationSchema = yup.object({
    title: yup.string().required('This Field Required'),
});

export const addTaskValidationSchema = yup.object({
    title: yup.string().required("This Field Required"),
    description: yup.string().required("This Field Required"),
    type: yup.string().required("This field is required"),
    startDate: yup.date().nullable(),
    deadline: yup.date().nullable().min(
        yup.ref('startDate'),
        "Deadline can't be before the start date"
    ),
    projectId: yup.string().nullable(),
    assignedTo: yup.array().of(yup.string()).nullable(),
    attachments: yup.array().of(yup.string()).nullable(),
    priority: yup.number().required("This Field Required"),
});