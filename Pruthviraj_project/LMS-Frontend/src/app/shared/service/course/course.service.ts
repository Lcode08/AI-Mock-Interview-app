import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpEventType, HttpResponse, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map, tap, switchMap } from 'rxjs/operators'; // Added switchMap import
import { environment } from 'src/environments/environment';
import { AuthService } from '../auth/auth.service';
import { of } from 'rxjs';

interface UploadResponse {
  success: boolean;
  fileUrl: string;
}

interface PresignedUrlResponse {
  url: string;
  fields: { [key: string]: string };
}


@Injectable({
  providedIn: 'root'
})
export class CourseService {
  private baseUrl = `${environment.apiUrl}api/course`;

  constructor(private http: HttpClient, private authService: AuthService) {}


  
  // Get presigned URL from backend
  getPresignedUrl(fileType: string): Observable<PresignedUrlResponse> {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${this.authService.getToken()}`
    });

    return this.http.post<PresignedUrlResponse>(
      `${this.baseUrl}/upload/presigned-url`,
      { fileType },
      { headers }
    );
  }

  // Upload to S3 using presigned URL
 // Enhanced S3 Upload with Progress
 uploadToS3(file: File, presignedData: PresignedUrlResponse): Observable<number | string> {
  return new Observable(observer => {
    const formData = new FormData();
    Object.entries(presignedData.fields).forEach(([key, value]) => {
      formData.append(key, value);
    });
    formData.append('file', file);

    const xhr = new XMLHttpRequest();
    
    xhr.upload.onprogress = (event) => {
      const progress = Math.round(100 * event.loaded / event.total);
      observer.next(progress);
    };

    xhr.onload = () => {
      if (xhr.status === 204) {
        observer.next(100);
        // Construct the S3 URL based on the bucket and key
        const key = presignedData.fields['key'];
        const bucketUrl = presignedData.url;
        const fileUrl = `${bucketUrl}/${key}`;
        observer.next(fileUrl);
        observer.complete();
      } else {
        observer.error(new Error('S3 upload failed'));
      }
    };

    xhr.onerror = () => {
      observer.error(new Error('S3 upload failed'));
    };

    xhr.open('POST', presignedData.url);
    xhr.send(formData);
  });
}


  // Get all courses
 // Replace getInstructorCourses with this
getAllCourses(): Observable<any> {
  return this.http.get(`${this.baseUrl}`).pipe(
    map(res => res),
    catchError(this.handleError)
  );
}
  // getInstructorCourses(): Observable<any> {
  //   return this.http.get(`${this.baseUrl}/instructor`).pipe(
  //     catchError(this.handleError)
  //   );
  // }

  // Get course by ID
  getCourseById(id: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  // Create new course
// Updated saveCourse method in CourseService
saveCourse(courseData: any, thumbnailFile?: File, videoFile?: File): Observable<any> {
  const formData = new FormData();
  // 1. Append JSON data with proper nesting
  formData.append('data', JSON.stringify({
    basicInfo: {
      title: courseData.title,
      category: courseData.category,
      level: courseData.level,
      shortDescription: courseData.shortDescription,
      description: courseData.description,
      learnings: courseData.learnings,
      requirements: courseData.requirements,
      featured: courseData.featured
    },
    media: {
      // Will be handled by backend based on files
    },
    curriculum: courseData.curriculum,
    additionalInfo: {
      faqs: courseData.faqs,
      tags: courseData.tags,
      messageToReviewer: courseData.messageToReviewer,
      contentRightsConfirmed: courseData.contentRightsConfirmed
    },
    pricing: courseData.pricing
  }));

  // 2. Append files with correct field names
  if (thumbnailFile) {
    formData.append('thumbnail', thumbnailFile, thumbnailFile.name);
  }
  if (videoFile) {
    formData.append('video', videoFile, videoFile.name);
  }

  // 3. Add authentication header
  const headers = new HttpHeaders({
    'Authorization': `Bearer ${this.authService.getToken()}`
  });

  return this.http.post(`${this.baseUrl}/add`, formData, { 
    headers,
    reportProgress: true,
    observe: 'events'
  }).pipe(
    catchError(this.handleError)
  );
}


  // In your Angular CourseService
  uploadFileDirect(file: File): Observable<any> {
    return this.getPresignedUrl(file.type).pipe(
      switchMap((presignedData: PresignedUrlResponse) => { // Added proper typing
        const formData = new FormData();
        Object.entries(presignedData.fields).forEach(([key, value]) => {
          formData.append(key, value as string); // Cast value to string to satisfy TypeScript
        });
        formData.append('file', file);
        
        return this.http.post(presignedData.url, formData);
      })
    );
  }

  // Update course
  updateCourse(id: string, courseData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/${id}`, courseData).pipe(
      catchError(this.handleError)
    );
  }

  // Delete course
  deleteCourse(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  // Error handling
  private handleError(error: any) {
    console.error('Service error:', error);
    let errorMessage = 'Something went wrong';
    if (error.error && error.error.message) {
      errorMessage = error.error.message;
    }
    return throwError(() => new Error(errorMessage));
  }
}