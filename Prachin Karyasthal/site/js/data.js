// Portfolio data comes from one local file:
//   data/content.js              -> everything you write yourself (the source of truth)
// No GitHub API calls are made.
import { content } from '../data/content.js';

const usernameFromUrl = (url) => {
  const match = /github\.com\/([^/?#]+)/i.exec(url || '');
  return match ? match[1] : '';
};

export function loadProfile() {
  const { profile, social, about, timeline, skills, projects } = content;
  return {
    name: profile.name,
    tagline: profile.tagline,
    location: profile.location,
    photo: profile.photo,
    username: usernameFromUrl(social.github),
    social,
    about,
    timeline,
    skills,
    projects,
  };
}
