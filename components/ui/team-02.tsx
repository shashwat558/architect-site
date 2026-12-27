"use client";
import { Mail, Globe } from "lucide-react";
import { motion } from "motion/react";

const InstagramIcon = ({ size = 16 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#clip-instagram-team02)">
      <path
        d="M12 2.162c3.204 0 3.584.012 4.849.07 1.17.054 1.805.249 2.228.413.56.218.96.478 1.38.898s.68.82.898 1.38c.164.423.36 1.058.413 2.228.058 1.265.07 1.645.07 4.849s-.012 3.584-.07 4.849c-.053 1.17-.249 1.805-.413 2.228a3.7 3.7 0 0 1-.898 1.38c-.42.42-.82.68-1.38.898-.423.164-1.058.36-2.228.413-1.265.058-1.645.07-4.849.07s-3.584-.012-4.849-.07c-1.17-.053-1.805-.249-2.228-.413a3.7 3.7 0 0 1-1.38-.898c-.42-.42-.68-.82-.898-1.38-.164-.423-.36-1.058-.413-2.228-.058-1.265-.07-1.645-.07-4.849s.012-3.584.07-4.849c.054-1.17.249-1.805.413-2.228.218-.56.478-.96.898-1.38s.82-.68 1.38-.898c.423-.164 1.058-.36 2.228-.413 1.265-.058 1.645-.07 4.849-.07M12 0C8.741 0 8.332.014 7.052.072 5.775.131 4.902.333 4.14.63a5.9 5.9 0 0 0-2.126 1.384A5.9 5.9 0 0 0 .63 4.14c-.297.763-.5 1.635-.558 2.912C.014 8.332 0 8.741 0 12s.014 3.668.072 4.948c.059 1.277.261 2.15.558 2.912.307.79.717 1.459 1.384 2.126A5.9 5.9 0 0 0 4.14 23.37c.763.297 1.635.5 2.912.558C8.332 23.986 8.741 24 12 24s3.668-.014 4.948-.072c1.277-.059 2.15-.261 2.912-.558a5.9 5.9 0 0 0 2.126-1.384 5.9 5.9 0 0 0 1.384-2.126c.297-.763.5-1.635.558-2.912.058-1.28.072-1.689.072-4.948s-.014-3.668-.072-4.948c-.059-1.277-.261-2.15-.558-2.912a5.9 5.9 0 0 0-1.384-2.126A5.9 5.9 0 0 0 19.86.63c-.763-.297-1.635-.5-2.912-.558C15.668.014 15.259 0 12 0m0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324M12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8m7.846-10.406a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0"
        fill="currentColor"
      />
    </g>
    <defs>
      <clipPath id="clip-instagram-team02">
        <rect width="24" height="24" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

const LinkedinIcon = ({ size = 16 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#clip-linkedin-team02)">
      <path
        d="M13.633 13.633h-2.37V9.92c0-.885-.017-2.025-1.234-2.025-1.235 0-1.424.965-1.424 1.96v3.778h-2.37V5.998H8.51v1.043h.031a2.5 2.5 0 0 1 2.246-1.233c2.403 0 2.846 1.58 2.846 3.637zM3.56 4.954a1.376 1.376 0 1 1 0-2.751 1.376 1.376 0 0 1 0 2.751m1.185 8.679H2.372V5.998h2.373zM14.815.001H1.18A1.17 1.17 0 0 0 0 1.154v13.691A1.17 1.17 0 0 0 1.18 16h13.635A1.17 1.17 0 0 0 16 14.845V1.153A1.17 1.17 0 0 0 14.815 0"
        fill="currentColor"
      />
    </g>
    <defs>
      <clipPath id="clip-linkedin-team02">
        <rect width="16" height="16" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

const DribbbleIcon = ({ size = 16 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#clip-dribbble-team02)">
      <path
        d="M15.942 4.242C12.683 7.617 8.333 8.7 1.874 9.117m16.25 1.583c-5.517-1.175-10.117.833-13.65 5.267M7.133 2.292c3.642 5 5 7.85 6.667 14.766M18.333 10a8.333 8.333 0 1 1-16.666 0 8.333 8.333 0 0 1 16.666 0"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
    <defs>
      <clipPath id="clip-dribbble-team02">
        <rect width="20" height="20" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

export type TeamEntry = {
  name: string;
  role: string;
  image: string;
  socials: {
    icon: React.ReactNode;
    link: string;
    label?: string;
  }[];
};

export const socialIconFor = (name: string): React.ReactNode => {
  const key = name.toLowerCase();
  if (key.includes("instagram")) return <InstagramIcon size={16} />;
  if (key.includes("behance")) return <DribbbleIcon size={16} />;
  if (key.includes("linkedin")) return <LinkedinIcon size={16} />;
  if (key.includes("mail") || key.includes("email")) return <Mail size={16} />;
  return <Globe size={16} />;
};

const defaultTeamData: TeamEntry[] = [
  {
    name: "Martha Finley",
    role: "Creative Director",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=540&fit=crop&crop=faces",
    socials: [
      { icon: <InstagramIcon size={16} />, link: "#" },
      { icon: <DribbbleIcon size={16} />, link: "#" },
      { icon: <LinkedinIcon size={16} />, link: "#" },
    ],
  },
  {
    name: "Floyd Miles",
    role: "Marketing Strategist",
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=540&fit=crop&crop=faces",
    socials: [
      { icon: <InstagramIcon size={16} />, link: "#" },
      { icon: <DribbbleIcon size={16} />, link: "#" },
      { icon: <LinkedinIcon size={16} />, link: "#" },
    ],
  },
  {
    name: "Glenna Snyder",
    role: "Lead Designer",
    image:
      "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=540&fit=crop&crop=faces",
    socials: [
      { icon: <InstagramIcon size={16} />, link: "#" },
      { icon: <DribbbleIcon size={16} />, link: "#" },
      { icon: <LinkedinIcon size={16} />, link: "#" },
    ],
  },
  {
    name: "Albert Flores",
    role: "UX/UI Developer",
    image:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=540&fit=crop&crop=faces",
    socials: [
      { icon: <InstagramIcon size={16} />, link: "#" },
      { icon: <DribbbleIcon size={16} />, link: "#" },
      { icon: <LinkedinIcon size={16} />, link: "#" },
    ],
  },
];

type TeamProps = {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  members?: TeamEntry[];
};

const EASE = [0.16, 1, 0.3, 1] as const;

const Team = ({
  eyebrow = "Team",
  title = "Meet our team",
  subtitle,
  description = "The people who draw, detail and build every Ad.Rs project.",
  members = defaultTeamData,
}: TeamProps) => {
  return (
    <section aria-labelledby="team-title" className="py-20 md:py-28">
      <div className="shell">
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: EASE }}
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div className="max-w-3xl">
            <p className="flex items-center gap-3 t-eyebrow text-[#B45309]">
              <span aria-hidden="true" className="h-px w-8 bg-current opacity-60" />
              {eyebrow}
            </p>
            <h2 id="team-title" className="mt-5 t-h2 text-[#3D2B1F]">
              {title}
              {subtitle ? <span className="t-accent text-[#B45309]"> {subtitle}</span> : null}
            </h2>
          </div>
          <p className="max-w-[40ch] t-body text-[#6B5B4F]">{description}</p>
        </motion.div>

        <ul className="mt-14 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-20 lg:grid-cols-4">
          {members?.map((member, index) => (
            <motion.li
              key={`${member.name}-${index}`}
              initial={{ y: 32, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.9, delay: (index % 4) * 0.08, ease: EASE }}
              className="group"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#EDE5D8]">
                {member.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- any host (Sanity CDN, local) without remotePatterns changes
                  <img
                    src={member.image}
                    alt={member.name}
                    width={540}
                    height={675}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover grayscale-[25%] transition-[transform,filter] duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] group-hover:grayscale-0"
                  />
                ) : null}
                {member.socials?.length > 0 ? (
                  <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-gradient-to-t from-[#211710]/60 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100">
                    {member.socials.map((social, idx) => (
                      <a
                        key={idx}
                        href={social.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label ? `${member.name} on ${social.label}` : `${member.name} profile`}
                        className="grid size-10 place-items-center bg-[#FAF6F1] text-[#3D2B1F] transition-colors hover:bg-[#D97706] hover:text-white"
                      >
                        {social.icon}
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="mt-5 flex items-baseline justify-between gap-3">
                <h3 className="t-h4 text-[#3D2B1F]">{member.name}</h3>
                <span className="t-caption text-[#3D2B1F]/40">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <p className="mt-1 t-small text-[#6B5B4F]">{member.role}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Team;
