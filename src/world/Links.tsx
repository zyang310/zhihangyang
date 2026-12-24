import { PROFILE } from '../data/profile';

/** Ways to reach Zhi Hang, resume first. */
export const Links = () => (
  <nav aria-label="Links">
    <a href={`${import.meta.env.BASE_URL}Zhi_Hang_Yang_Resume.pdf`}>Resume</a>
    {PROFILE.links.map((link) => (
      <a key={link.label} href={link.href}>
        {link.label}
      </a>
    ))}
  </nav>
);
