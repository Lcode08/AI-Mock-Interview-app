import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CourseService } from 'src/app/shared/service/course/course.service';
import { Course } from 'src/app/models/model';

@Component({
  selector: 'app-course-details',
  templateUrl: './course-details-2.component.html',
  styleUrls: ['./course-details-2.component.scss'],
  standalone:false
})
export class CourseDetails2Component implements OnInit {
  course!: Course;
  loading = true;
  error: string | null = null;
routes: any;

  constructor(
    private route: ActivatedRoute,
    private courseService: CourseService
  ) {}

  ngOnInit() {
    this.route.params.subscribe(params => {
      const courseId = params['id'];
      this.loadCourse(courseId);
    });
  }

  private loadCourse(id: string) {
    this.loading = true;
    this.error = null;

    this.courseService.getCourseById(id).subscribe({
      next: (response) => {
        this.course = response.data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load course details';
        this.loading = false;
        console.error('Error loading course:', err);
      }
    });
  }

  formatDuration(minutes: number): string {
    if (!minutes) return '0h 00m';
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes.toString().padStart(2, '0')}m`;
  }

  get discountPercentage(): number {
    if (!this.course?.pricing?.hasDiscount) return 0;
    return Math.round(
      ((this.course.pricing.price - this.course.pricing.discountPrice) / 
      this.course.pricing.price) * 100
    );
  }
}