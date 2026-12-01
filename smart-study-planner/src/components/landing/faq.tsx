import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'What is Studybaazi?',
    answer:
      'Studybaazi is a free online study planner and spaced repetition revision tracker designed for students and self-learners. It helps you organize subjects and topics, generate realistic daily study schedules based on your available time, automate revision dates, and track your learning progress in one unified dashboard.',
  },
  {
    question: 'Is Studybaazi completely free?',
    answer:
      'Yes, Studybaazi is completely free to use. You can create personalized study plans, add subjects and topics, schedule spaced revisions, track daily study hours, view progress analytics, and export your timetable as a PDF at no cost.',
  },
  {
    question: 'How can I create a personalized study timetable?',
    answer:
      'Sign up for a free account, create a new study plan, add your subjects and topics along with their estimated learning durations, configure your daily available study hours and revision intervals, and generate your schedule. Studybaazi automatically organizes your learning and revision sessions across the calendar.',
  },
  {
    question: 'Can I create a study schedule based on my available time?',
    answer:
      'Yes. Studybaazi’s scheduling engine takes into account your daily available study hours, maximum daily workload, weekly off-days, preferred study window, topic learning duration, and revision session length. It distributes tasks realistically across days rather than overloading any single day.',
  },
  {
    question: 'What is spaced repetition?',
    answer:
      'Spaced repetition is a proven learning technique where you review newly learned material at increasing time intervals—such as after 1 hour, 24 hours, 3 days, 7 days, 15 days, and 30 days. Reviewing concepts right before you are likely to forget them strengthens long-term memory retention.',
  },
  {
    question: 'Can I customize revision intervals?',
    answer:
      'Yes. You can choose from standard spaced repetition intervals like 1 hour, 24 hours, 3 days, 7 days, 15 days, 30 days, and 45 days, or define custom intervals that match your exam timeline and study preferences.',
  },
  {
    question: 'Can I track daily study hours?',
    answer:
      'Yes. Studybaazi tracks both your planned daily study workload and your actual logged study time using the built-in focus timer and task completion logs, giving you clear comparisons between estimated and actual hours.',
  },
  {
    question: 'Can I manage multiple study plans?',
    answer:
      'Yes. You can create and manage multiple study plans simultaneously—for example, separate plans for college coursework, competitive exam preparation, and skill development—while viewing all of today’s due tasks in one unified daily dashboard.',
  },
  {
    question: 'Can I export my study timetable as a PDF?',
    answer:
      'Yes. You can export your generated study timetable into a clean, structured PDF document so you can print it out for your study desk or review it offline anytime.',
  },
  {
    question: 'Can I use Studybaazi for SSC and UPSC preparation?',
    answer:
      'Yes. Studybaazi is well suited for competitive exam aspirants preparing for SSC, UPSC, Banking, Railway, and other multi-subject examinations where covering a large syllabus and retaining topics through systematic revisions over several months is essential.',
  },
  {
    question: 'Can I reschedule missed study sessions?',
    answer:
      'Yes. If you miss a day or fall behind on scheduled tasks, Studybaazi highlights overdue learning and revision tasks and provides missed task recovery tools to reschedule them cleanly without forcing you to rebuild your entire plan.',
  },
  {
    question: 'Can I track my learning and revision progress?',
    answer:
      'Yes. Studybaazi provides topic-wise completion tracking, learning versus revision progress breakdowns, revision completion rates, study streaks, and calendar consistency heatmaps so you can monitor your progress every day.',
  },
];

export function FaqSection() {
  return (
    <section id="faq" className="py-16 md:py-24 bg-background scroll-mt-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground text-base sm:text-lg">
            Everything you need to know about planning your studies, configuring revisions, and
            tracking progress on Studybaazi.
          </p>
        </div>

        {/* Native HTML <details> ensures all FAQ content is rendered in HTML for SEO and accessibility */}
        <div className="max-w-3xl mx-auto divide-y divide-border rounded-2xl border border-border bg-card shadow-sm">
          {faqs.map((faq, idx) => (
            <details
              key={faq.question}
              className="group p-5 sm:p-6"
              open={idx === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-semibold text-base sm:text-lg text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-md">
                <span>{faq.question}</span>
                <ChevronDown
                  className="h-5 w-5 text-muted-foreground shrink-0 transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed pr-6">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}