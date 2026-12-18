import { getEducation } from '@/lib/content';

export default function Education() {
  return (
    <section className="study-record" aria-labelledby="education-heading">
      <h2 id="education-heading">Education &amp; training</h2>
      <ol>
        {getEducation().map((item) => (
          <li key={item.id}>
            <span>{item.period.replace(' - ', ' – ')}</span>
            <div>
              <h3>{item.degree}</h3>
              <p>{item.school}</p>
              {item.description && <p>{item.description}</p>}
              {item.grade && <p>{item.grade}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
