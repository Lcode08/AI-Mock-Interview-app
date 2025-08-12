import { Component, OnInit } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { routes } from 'src/app/shared/service/routes/routes';
import { pageSelection, PaginationService, tablePageSize } from 'src/app/shared/service/custom-pagination/pagination.service';
import { Sort } from '@angular/material/sort';
import { CourseService } from 'src/app/shared/service/course/course.service';

interface InstructorCourse {
  sNo: number;
  _id: string;
  courseName: string;
  category: string;
  level: string;
  shortDescription: string;
  description: string;
  lessons: number;
  quizzes: number;
  duration: string;
  students: number;
  price: number;
  ratings: number;
  status: 'published' | 'pending' | 'draft';
  media: {
    thumbnailUrl: string;
  };
  createdAt: Date;
  featured: boolean;
}

@Component({
  selector: 'app-instructor-course',
  templateUrl: './instructor-course.component.html',
  styleUrls: ['./instructor-course.component.scss'],
  standalone: false
})
export class InstructorCourseComponent implements OnInit {
  public routes = routes;
  public tabs = [
  { id: 'published', label: 'Published', status: 'published', active: true },
  { id: 'pending', label: 'Pending', status: 'pending', active: false },
  { id: 'draft', label: 'Draft', status: 'draft', active: false },
  { id: 'inactive', label: 'Inactive', status: 'inactive', active: false }
];

public filteredData: InstructorCourse[] = [];
public selectedCourse: InstructorCourse | null = null;

public pagedItems: any[] = [];
public totalItems: number = 0;
public pages: number[] = [];
public totalPages: number = 0;
  // Pagination variables
  public pageSize = 6;
  public tableData: InstructorCourse[] = [];
  public tableDataCopy: InstructorCourse[] = [];
  public actualData: InstructorCourse[] = [];
  public currentPage = 1;
  public skip = 0;
  public limit: number = this.pageSize;
  public serialNumberArray: number[] = [];
  public totalData = 0;
  public pageSelection: pageSelection[] = [];
  dataSource!: MatTableDataSource<InstructorCourse>;
  public searchDataValue = '';

  // Statistics
  public activeCoursesCount = 0;
  public pendingCoursesCount = 0;
  public draftCoursesCount = 0;
  public freeCoursesCount = 0;
  public paidCoursesCount = 0;

  constructor(
    private courseService: CourseService,
    private router: Router,
    private pagination: PaginationService
  ) {}

  ngOnInit(): void {
  this.loadCourses();
  this.filterCourses('published');
}

private loadCourses(): void {
  this.courseService.getAllCourses().subscribe({
    next: (res: any) => {
      if (res.success) {
        this.actualData = this.mapCourses(res.data);
        this.totalItems = this.actualData.length;
        this.calculateStatistics();
        this.setPagination();
        this.filterCourses('published');
      }
    },
    error: (error) => console.error('Error:', error)
  });
}

public setPage(page: number): void {
  if (page < 1 || page > this.totalPages) return;
  this.currentPage = page;
  this.updatePagedItems();
}

private setPagination(): void {
  this.totalPages = Math.ceil(this.totalItems / this.pageSize);
  this.pages = Array.from({length: this.totalPages}, (_, i) => i + 1);
  this.updatePagedItems();
}

private updatePagedItems(): void {
  const startIndex = (this.currentPage - 1) * this.pageSize;
  const endIndex = startIndex + this.pageSize;
  this.pagedItems = this.filteredData.slice(startIndex, endIndex);
}
public filterCourses(status: string): void {
  this.tabs.forEach(tab => tab.active = tab.status === status);
  this.filteredData = this.actualData.filter(course => 
    status === 'inactive' ? course.featured === false : course.status === status
  );
  this.totalItems = this.filteredData.length;
  this.currentPage = 1;
  this.setPagination();
}

public getStatusCount(status: string): number {
  return this.actualData.filter(course => 
    status === 'inactive' ? course.featured === false : course.status === status
  ).length;
}

public editCourse(course: InstructorCourse): void {
  // Implement edit logic
  // this.router.navigate([this.routes.instructorEditCourse, course._id]);
}

  private mapCourses(courses: any[]): InstructorCourse[] {
    return courses.map((course, index) => ({
      sNo: index + 1,
      _id: course._id,
      courseName: course.basicInfo?.title || 'Untitled Course',
      category: course.basicInfo?.category || 'General',
      level: course.basicInfo?.level || 'Beginner',
      shortDescription: course.basicInfo?.shortDescription || '',
      description: course.basicInfo?.description || '',
      lessons: course.curriculum?.length || 0,
      quizzes: course.quizzesCount || 0,
      duration: this.formatDuration(course.totalDuration || 0),
      students: course.enrolledStudents || 0,
      price: course.pricing?.price || 0,
      ratings: course.averageRating || 0,
      status: this.mapStatus(course.status),
      media: {
        thumbnailUrl: course.media?.thumbnailUrl || 'assets/img/course/default-thumbnail.jpg'
      },
      createdAt: new Date(course.createdAt),
      featured: course.featured || false
    }));
  }

  private mapStatus(backendStatus: string): 'published' | 'pending' | 'draft' {
    const statusMap: { [key: string]: 'published' | 'pending' | 'draft' } = {
      'published': 'published',
      'under_review': 'pending',
      'draft': 'draft'
    };
    return statusMap[backendStatus] || 'draft';
  }

  private formatDuration(minutes: number): string {
    if (!minutes) return '0h 00m';
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return `${hours}h ${remainingMinutes.toString().padStart(2, '0')}m`;
  }

  private calculateStatistics(): void {
    this.activeCoursesCount = this.actualData.filter(c => c.status === 'published').length;
    this.pendingCoursesCount = this.actualData.filter(c => c.status === 'pending').length;
    this.draftCoursesCount = this.actualData.filter(c => c.status === 'draft').length;
    this.freeCoursesCount = this.actualData.filter(c => c.price === 0).length;
    this.paidCoursesCount = this.actualData.length - this.freeCoursesCount;
  }

  private setupPagination(): void {
    this.pagination.tablePageSize.subscribe((res: tablePageSize) => {
      if (this.router.url === this.routes.instructorCourse) {
        this.getTableData({ skip: res.skip, limit: res.limit });
        this.pageSize = res.pageSize;
      }
    });
  }

 private getTableData(pageOption: pageSelection): void {
  this.tableData = [];
  this.tableDataCopy = [];
  this.serialNumberArray = [];
  this.totalData = this.filteredData.length;

  this.filteredData
    .slice(pageOption.skip, pageOption.limit)
    .forEach((course, index) => {
      const serialNumber = index + 1;
      this.tableData.push(course);
      this.tableDataCopy.push(course);
      this.serialNumberArray.push(serialNumber);
    });

  this.dataSource = new MatTableDataSource<InstructorCourse>(this.tableData);
  this.pagination.calculatePageSize.next({
    totalData: this.totalData,
    pageSize: this.pageSize,
    tableData: this.tableData,
    tableDataCopy: this.tableDataCopy,
    serialNumberArray: this.serialNumberArray,
  });
}

  public searchData(value: string): void {
    this.dataSource.filter = value.trim().toLowerCase();
    this.tableData = this.dataSource.filteredData;
  }

  public sortData(sort: Sort): void {
    const data = this.tableData.slice();

    if (!sort.active || sort.direction === '') {
      this.tableData = data;
      return;
    }

    this.tableData = data.sort((a, b) => {
      const isAsc = sort.direction === 'asc';
      switch (sort.active) {
        case 'courseName': return compare(a.courseName, b.courseName, isAsc);
        case 'students': return compare(a.students, b.students, isAsc);
        case 'price': return compare(a.price, b.price, isAsc);
        case 'ratings': return compare(a.ratings, b.ratings, isAsc);
        case 'status': return compare(a.status, b.status, isAsc);
        default: return 0;
      }
    });
  }
  public deleteCourse(course: InstructorCourse): void {
  if (confirm('Are you sure you want to delete this course?')) {
    this.courseService.deleteCourse(course._id).subscribe({
      next: () => {
        // Remove from actualData
        this.actualData = this.actualData.filter(c => c._id !== course._id);
        // Update filtered data and pagination
        this.filterCourses(this.tabs.find(t => t.active)?.status || 'published');
        this.calculateStatistics();
      },
      error: (err) => console.error('Error deleting course:', err)
    });
  }
}

  public changePageSize(pageSize: number): void {
    this.pageSelection = [];
    this.limit = pageSize;
    this.skip = 0;
    this.currentPage = 1;
    this.pagination.tablePageSize.next({
      skip: this.skip,
      limit: this.limit,
      pageSize: this.pageSize,
    });
  }
}

function compare(a: any, b: any, isAsc: boolean): number {
  return (a < b ? -1 : 1) * (isAsc ? 1 : -1);
}
