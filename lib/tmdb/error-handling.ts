/**
 * Error handling utilities for TMDB API operations
 * Provides consistent error processing and context enrichment
 */

import {
  TMDBError,
  TMDBTVError,
  TMDBMovieError,
  TMDBValidationError,
  TMDBRateLimitError,
  TMDBNotFoundError,
} from "@/lib/types/tmdb";

export type MediaType = "movie" | "tv";

/** Name used in error messages, and the error class thrown for a media type. */
const MEDIA = {
  movie: { label: "movie", ErrorClass: TMDBMovieError },
  tv: { label: "TV show", ErrorClass: TMDBTVError },
} as const;

/**
 * Validates a movie or TV show ID parameter
 * @throws {TMDBValidationError} When ID is invalid
 */
export function validateMediaId(mediaType: MediaType, id: number): void {
  if (!Number.isInteger(id) || id <= 0) {
    throw new TMDBValidationError(
      `Invalid ${MEDIA[mediaType].label} ID: ${id}. Must be a positive integer.`,
      {
        providedId: id,
        expectedType: "positive integer",
        function: "validateMediaId",
      }
    );
  }
}

/**
 * Validates page number parameter
 * @param page - The page number to validate
 * @throws {TMDBValidationError} When page is invalid
 */
export function validatePageNumber(page: number): void {
  if (!Number.isInteger(page) || page <= 0) {
    throw new TMDBValidationError(`Invalid page number: ${page}. Must be a positive integer.`, {
      providedPage: page,
      expectedType: "positive integer",
      function: "validatePageNumber",
    });
  }
}

/**
 * Error wrapper for movie and TV show operations.
 *
 * Maps the HTTP status on a thrown error (see `TMDBHttpError`) to a typed error:
 * 404 becomes `TMDBNotFoundError`, 429 becomes `TMDBRateLimitError`, and anything
 * else becomes the media type's own error with `httpStatus` in its context.
 *
 * @param mediaType - Which kind of title the operation is about
 * @param operation - Description of the operation being performed
 * @param context - Additional context for debugging
 * @param fn - The async function to execute
 */
export async function withTMDBErrorHandling<T>(
  mediaType: MediaType,
  operation: string,
  context: Record<string, unknown>,
  fn: () => Promise<T>
): Promise<T> {
  const { label, ErrorClass } = MEDIA[mediaType];
  try {
    return await fn();
  } catch (error) {
    // If it's already one of our typed errors, re-throw it
    if (error instanceof TMDBError) {
      throw error;
    }

    const originalError = error instanceof Error ? error : new Error(String(error));
    const status = getHttpStatus(error);

    if (status === 404) {
      throw new TMDBNotFoundError(
        `${capitalize(label)} not found during ${operation}`,
        { ...context, httpStatus: status },
        originalError
      );
    }

    if (status === 429) {
      throw new TMDBRateLimitError(
        `Rate limit exceeded during ${operation}`,
        undefined,
        { ...context, httpStatus: status },
        originalError
      );
    }

    throw new ErrorClass(
      `Failed to ${operation}`,
      {
        ...context,
        ...(status !== undefined && { httpStatus: status }),
        originalMessage: originalError.message,
      },
      originalError
    );
  }
}

function getHttpStatus(error: unknown): number | undefined {
  if (error && typeof error === "object" && "status" in error) {
    const status = (error as { status: unknown }).status;
    return typeof status === "number" ? status : undefined;
  }
  return undefined;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
