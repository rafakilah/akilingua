import { courseEN } from './course.en.js'
import { courseFR } from './course.fr.js'

export const COURSES = {
  en: courseEN,
  fr: courseFR,
}

export const COURSE_LIST = [courseEN, courseFR]

// Total node count (lesson + boss) per course, dipakai untuk peta & progress
export function unitNodes(unit) {
  return [...unit.lessons, unit.boss]
}
