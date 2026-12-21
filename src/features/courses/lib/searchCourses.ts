import { getAllCourseSummaries } from "./courses";
import { normalizeCourseId } from "@/lib/courseCode";

export interface CourseSearchResult {
  catalog_course_id: string;
  title: string;
}

export interface SearchCoursesOptions {
  limit?: number;
}

/**
 * Normalize a search query for course matching.
 * Handles variants: "CS-300", "CS 300", "CS300" → all become "CS300"
 */
function normalizeQueryForCourseSearch(query: string): string {
  return normalizeCourseId(query).toLowerCase();
}

export async function searchCourses(
  query: string,
  options: SearchCoursesOptions = {}
): Promise<CourseSearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 1) {
    return [];
  }

  const parsedLimit = options.limit ?? 10;
  const limit = Math.min(Math.max(Number.isFinite(parsedLimit) ? parsedLimit : 10, 1), 50);

  const normalizedQuery = normalizeQueryForCourseSearch(trimmed);
  const q = trimmed.toLowerCase();
  
  return (await getAllCourseSummaries())
    .filter((course) => {
      const courseId = course.catalog_course_id.toLowerCase();
      const normalizedCourseId = normalizeCourseId(course.catalog_course_id).toLowerCase();
      const title = course.title.toLowerCase();
      
      return (
        courseId.includes(q) ||
        normalizedCourseId.includes(normalizedQuery) ||
        title.includes(q)
      );
    })
    .sort((a, b) => a.catalog_course_id.localeCompare(b.catalog_course_id))
    .slice(0, limit);
}
