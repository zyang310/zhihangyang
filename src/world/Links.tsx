import { PROFILE } from '../data/profile';

/** Shortcuts that also work from the yard. */
export const Links = () => (
  <nav aria-label="Links">
    <a href="#desk/projects">Projects</a>
    <a href={`${import.meta.env.BASE_URL}Zhi_Hang_Yang_Resume.pdf`}>Resume</a>
    {PROFILE.links.map((link) => (
      <a key={link.label} href={link.href}>
        {link.label}
      </a>
    ))}
  </nav>
);
