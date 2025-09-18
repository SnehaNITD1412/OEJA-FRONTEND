// import { useState, useRef, useEffect } from "react";
// import FullCalendar from "@fullcalendar/react";
// import dayGridPlugin from "@fullcalendar/daygrid";
// import timeGridPlugin from "@fullcalendar/timegrid";
// import interactionPlugin, { DateClickArg } from "@fullcalendar/interaction";
// import { EventInput, EventClickArg } from "@fullcalendar/core";
// import { Modal } from "../components/ui/modal";
// import { useModal } from "../hooks/useModal";
// import PageMeta from "../components/common/PageMeta";
// import ViewSchedule from "../pages/Schedule/ViewSchedule"; // ✅ Step 1: Import this

// interface CalendarEvent extends EventInput {
//   extendedProps: {
//     type: string;
//     editable?: boolean;
//   };
// }

// const Calendar: React.FC = () => {
//   const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
//   const [eventTitle, setEventTitle] = useState("");
//   const [eventStartDate, setEventStartDate] = useState("");
//   const [eventType, setEventType] = useState("Appointment");
//   const [events, setEvents] = useState<CalendarEvent[]>([]);
//   const [selectedDateForSchedule, setSelectedDateForSchedule] = useState<string | null>(null); // ✅ Step 2: State
//   const calendarRef = useRef<FullCalendar>(null);
//   const { isOpen, openModal, closeModal } = useModal();

//   const eventColors: Record<string, string> = {
//     Appointment: "bg-blue-500",
//     Important: "bg-yellow-500",
//     Leave: "bg-red-500",
//   };

//   useEffect(() => {
//   setEvents([
//     {
//       id: "A001",
//       title: "John Doe",
//       start: "2025-07-26T10:00",
//       extendedProps: { type: "Appointment", editable: true },
//     },
//     {
//       id: "A002",
//       title: "Jane Smith",
//       start: "2025-07-26T11:30",
//       extendedProps: { type: "Appointment", editable: true },
//     },
//   ]);
// }, []);


//   const handleDateClick = (arg: DateClickArg) => {
//     const iso = new Date(arg.dateStr).toISOString().slice(0, 16);
//     resetModalFields();
//     setEventStartDate(iso);
//     setSelectedDateForSchedule(arg.dateStr); // ✅ Step 3: Set date
//     openModal();
//   };

//   const handleEventClick = (clickInfo: EventClickArg) => {
//     const event = clickInfo.event;
//     const editable = event.extendedProps.editable;
//     if (!editable) return;

//     setSelectedEvent(event as unknown as CalendarEvent);
//     setEventTitle(event.title);
//     setEventStartDate(event.start?.toISOString().slice(0, 16) || "");
//     setEventType(event.extendedProps.type);
//     openModal();
//   };

//   const handleAddOrUpdateEvent = () => {
//     const newEvent: CalendarEvent = {
//       id: selectedEvent ? selectedEvent.id : Date.now().toString(),
//       title: eventTitle,
//       start: eventStartDate,
//       extendedProps: { type: eventType, editable: eventType !== "Leave" },
//       editable: eventType !== "Leave",
//     };

//     setEvents((prevEvents) =>
//       selectedEvent
//         ? prevEvents.map((event) => (event.id === selectedEvent.id ? newEvent : event))
//         : [...prevEvents, newEvent]
//     );

//     closeModal();
//     resetModalFields();
//   };

//   const resetModalFields = () => {
//     setSelectedEvent(null);
//     setEventTitle("");
//     setEventStartDate("");
//     setEventType("Appointment");
//   };

//   const renderEventContent = (eventInfo: any) => {
//     const type = eventInfo.event.extendedProps.type;
//     const colorClass = eventColors[type] || "bg-gray-400";
//     return (
//       <div className={`p-1 text-white rounded-sm ${colorClass}`}>
//         <div>{eventInfo.event.title}</div>
//         <div className="text-xs">{eventInfo.timeText}</div>
//       </div>
//     );
//   };

//   return (
//     <>
//       <PageMeta title="Doctor Calendar" description="Doctor Schedule Management" />
//       <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-4">
//         <FullCalendar
//           ref={calendarRef}
//           plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
//           initialView="dayGridMonth"
//           headerToolbar={{
//             left: "prev,next today",
//             center: "title",
//             right: "dayGridMonth,timeGridWeek,timeGridDay",
//           }}
//           events={events}
//           dateClick={handleDateClick}
//           eventClick={handleEventClick}
//           eventContent={renderEventContent}
//           editable={true}
//         />
//       </div>

//       {/* ✅ Step 4: Link ViewSchedule if any date is selected */}
//       {selectedDateForSchedule && (
//         <div className="mt-6">
//           <ViewSchedule selectedDate={selectedDateForSchedule} />
//         </div>
//       )}

//       <Modal isOpen={isOpen} onClose={closeModal} className="max-w-md p-6">
//         <h3 className="text-lg font-semibold mb-2">
//           {selectedEvent ? "Edit Event" : "Add New Event"}
//         </h3>
//         <div className="space-y-4">
//           <div>
//             <label className="block text-sm font-medium">Patient Name / Event Title</label>
//             <input
//               type="text"
//               className="w-full border px-3 py-2 rounded"
//               value={eventTitle}
//               onChange={(e) => setEventTitle(e.target.value)}
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium">Select Type</label>
//             <select
//               className="w-full border px-3 py-2 rounded"
//               value={eventType}
//               onChange={(e) => setEventType(e.target.value)}
//             >
//               <option>Appointment</option>
//               <option>Important</option>
//               <option>Leave</option>
//             </select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium">Date & Time</label>
//             <input
//               type="datetime-local"
//               className="w-full border px-3 py-2 rounded"
//               value={eventStartDate}
//               onChange={(e) => setEventStartDate(e.target.value)}
//             />
//           </div>
//         </div>

//         <div className="flex justify-end gap-3 mt-6">
//           <button onClick={closeModal} className="px-4 py-2 border rounded">
//             Cancel
//           </button>
//           <button
//             onClick={handleAddOrUpdateEvent}
//             className="px-4 py-2 bg-blue-600 text-white rounded"
//           >
//             {selectedEvent ? "Update" : "Add"}
//           </button>
//         </div>
//       </Modal>
//     </>
//   );
// };

// export default Calendar;
// import { useState, useEffect, useRef } from "react";
// import FullCalendar from "@fullcalendar/react";
// import dayGridPlugin from "@fullcalendar/daygrid";
// import interactionPlugin, { DateClickArg } from "@fullcalendar/interaction";
// import { EventInput } from "@fullcalendar/core";
// import PageMeta from "../components/common/PageMeta";
// import ViewSchedule from "../pages/Schedule/ViewSchedule";
// import { apiFetch } from "../api";

// interface CalendarEvent extends EventInput {
//   extendedProps: {
//     type: string;
//     appointmentId: string;
//   };
// }

// const Calendar: React.FC = () => {
//   const [events, setEvents] = useState<CalendarEvent[]>([]);
//   const [selectedDateForSchedule, setSelectedDateForSchedule] = useState<string | null>(null);
//   const calendarRef = useRef<FullCalendar>(null);

//   // ✅ Fetch appointments from backend
//   const fetchAppointments = async () => {
//     try {
//       const res = await apiFetch("/api/doctor/appointments", { method: "GET" });
//       if (!res.success) throw new Error(res.error || "Failed to fetch appointments");

//       // Map appointments to FullCalendar events
//       const mappedEvents = res.data.map((appt: any) => ({
//         id: appt._id,
//         title: appt.patientName || "Appointment",
//         start: appt.dateTime, // must be ISO string
//         extendedProps: {
//           type: "Appointment",
//           appointmentId: appt.id,
//         },
//       }));

//       setEvents(mappedEvents);
//       // console.log(mappedEvents);
//     } catch (err) {
//       console.error("Error fetching appointments:", err);
//     }

//   useEffect(() => {
//     fetchAppointments();
//   }, []);

//   // ✅ Handle date click → just set selected date
//   const handleDateClick = (arg: DateClickArg) => {
//     setSelectedDateForSchedule(arg.dateStr);
//   };

//   // ✅ Custom cell content → show appointment count
//   const renderDayCellContent = (arg: any) => {
//     const dateStr = arg.date.toISOString().split("T")[0]; // e.g. "2025-08-30"
//     const count = events.filter(
//       (ev) => ev.start && ev.start.toString().startsWith(dateStr)
//     ).length;

//     return (
//       <div className="relative w-full h-full">
//         <div className="text-sm">{arg.dayNumberText}</div>
//         {count > 0 && (
//           <span className="absolute top-1 right-1 text-xs bg-blue-500 text-white px-1 rounded">
//             {count}
//           </span>
//         )}
//       </div>
//     );
//   };

//   return (
//     <>
//       <PageMeta title="Doctor Calendar" description="Doctor Schedule Management" />
//       <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-4">
//         <FullCalendar
//           ref={calendarRef}
//           plugins={[dayGridPlugin, interactionPlugin]}
//           initialView="dayGridMonth"
//           headerToolbar={{
//             left: "prev,next today",
//             center: "title",
//             right: "dayGridMonth",
//           }}
//           events={events}
//           dateClick={handleDateClick}
//           dayCellContent={renderDayCellContent} // 👈 replaced eventContent
//         />
//       </div>

//       {/* ✅ Appointments list for selected date */}
//       {selectedDateForSchedule && (
//         <div className="mt-6">
//           <h2 className="text-lg font-semibold mb-2">
//             Appointments on {selectedDateForSchedule}
//           </h2>
         
//           <ViewSchedule selectedDate={selectedDateForSchedule} />
//           {events.map((key,index)=>{
//             return(
//               <div key={index}>
//                 {key.title}
//               </div>

//             )
//           })}
//         </div>
//       )}
//     </>
//   );
// };

// export default Calendar;
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin, { DateClickArg } from "@fullcalendar/interaction";
import { EventInput } from "@fullcalendar/core";
import PageMeta from "../components/common/PageMeta";
import { apiFetch } from "../api";

interface CalendarEvent extends EventInput {
  extendedProps: {
    type: string;
    appointmentId: string;
    problem?: string;
    status?: string;
    meetLink?: string;
    patientEmail?: string;
  };
}

const Calendar: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedDateForSchedule, setSelectedDateForSchedule] = useState<string | null>(null);
  const calendarRef = useRef<FullCalendar>(null);

  // ✅ Fetch appointments from backend
  const fetchAppointments = async () => {
    try {
      const res = await apiFetch("/api/doctor/appointments", { method: "GET" });
      if (!res.success) throw new Error(res.error || "Failed to fetch appointments");

      const mappedEvents = res.data.map((appt: any) => ({
        id: appt._id,
        title: appt.patientName || "Appointment",
        start: new Date(`${appt.date.split("T")[0]}T${appt.startTime}`).toISOString(),
        end: new Date(`${appt.date.split("T")[0]}T${appt.endTime}`).toISOString(),
        extendedProps: {
          type: "Appointment",
          appointmentId: appt._id,
          problem: appt.problem,
          status: appt.status,
          meetLink: appt.meetLink,
          patientEmail: appt.patientEmail,
        },
      }));

      setEvents(mappedEvents);
  // fetched & mapped events
    } catch (err) {
      console.error("Error fetching appointments:", err);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  // ✅ Handle date click → just set selected date
  const handleDateClick = (arg: DateClickArg) => {
    setSelectedDateForSchedule(arg.dateStr);
  };

  // ✅ Custom cell content → show appointment count
  const renderDayCellContent = (arg: any) => {
    const dateStr = arg.date.toISOString().split("T")[0];
    const count = events.filter(
      (ev) => ev.start && ev.start.toString().startsWith(dateStr)
    ).length;

    return (
      <div className="relative w-full h-full">
        <div className="text-sm">{arg.dayNumberText}</div>
        {count > 0 && (
          <span className="absolute top-1 right-1 text-xs bg-blue-500 text-white px-1 rounded">
            {count}
          </span>
        )}
      </div>
    );
  };

  // ✅ Get appointments for selected date
  const eventsForSelectedDate = selectedDateForSchedule
    ? events.filter((ev) =>
        ev.start?.toString().startsWith(selectedDateForSchedule)
      )
    : [];

  return (
    <>
      <PageMeta title="Doctor Calendar" description="Doctor Schedule Management" />
      <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-4">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth",
          }}
          events={events}
          dateClick={handleDateClick}
          dayCellContent={renderDayCellContent}
        />
      </div>

      {/* ✅ Appointments list for selected date */}
      {selectedDateForSchedule && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold mb-2">
            Appointments on {selectedDateForSchedule}
          </h2>

          {eventsForSelectedDate.length > 0 ? (
            <div className="space-y-2">
              {eventsForSelectedDate.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3 border rounded-lg shadow-sm bg-gray-50"
                >
                  <p className="font-medium">{ev.title}</p>
                  <p className="text-sm text-gray-600">
                    Problem: {ev.extendedProps.problem}
                  </p>
                  <p className="text-sm text-gray-600">
                    Time:{" "}
                    {new Date(ev.start as string).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    -{" "}
                    {new Date(ev.end as string).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="text-sm text-gray-600">
                    Status: {ev.extendedProps.status}
                  </p>
                  {ev.extendedProps.meetLink && (
                    <p className="text-sm text-blue-600">
                      Link: {ev.extendedProps.meetLink}
                    </p>
                  )}
                  {ev.extendedProps.patientEmail && (
                    <p className="text-sm text-gray-600">
                      Email: {ev.extendedProps.patientEmail}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No appointments on this day.</p>
          )}
        </div>
      )}
    </>
  );
};

export default Calendar;
