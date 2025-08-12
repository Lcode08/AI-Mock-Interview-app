import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, map } from 'rxjs';
import { routes } from '../routes/routes';

import {
  instructorCourseList,
  courseList,
  courseGrid,
  allInstructorList,
  allInstructorGrid,
  instructorTicket1,
  instructorTicket4,
  instructorTicket2,
  instructorTicket3,
  latestTransaction,
  Instructor_sideBar,
  Student_sideBar,
  apiResultFormat,
} from 'src/app/models/model';
import { Base } from 'primeng/base';

@Injectable({
  providedIn: 'root',
})
export class DataService {
  messages = '';
  message: BehaviorSubject<string>;
  constructor(private http: HttpClient) {
    this.message = new BehaviorSubject(this.messages);
  }
  nextmessage(data: string) {
    this.message.next(data);
  }
  public getInstructorCourseList(): Observable<apiResultFormat> {
    return this.http.get<apiResultFormat>('assets/JSON/instructorCourseList.json').pipe(
      map((res: apiResultFormat) => {
        return res;
      })
    );
  }
  public getInstructorAnnouncement(): Observable<apiResultFormat> {
    return this.http.get<apiResultFormat>('assets/JSON/instructor-announcements.json').pipe
    (map((res: apiResultFormat) => {
          return res;
        })
      );
  }
  public getInstructorAssignment(): Observable<apiResultFormat> {
    return this.http.get<apiResultFormat>('assets/JSON/instructor-assignment.json').pipe(
        map((res: apiResultFormat) => {
          return res;
        })
      );
  }
  public getInstructorQuizResult(): Observable<apiResultFormat> {
    return this.http.get<apiResultFormat>('assets/JSON/instructor-quiz-result.json').pipe(
        map((res: apiResultFormat) => {
          return res;
        })
      );
  }
  public getPayout(): Observable<apiResultFormat> {
    return this.http.get<apiResultFormat>('assets/JSON/payouts.json').pipe(
        map((res: apiResultFormat) => {
          return res;
        })
      );
  }
  public getStudentList(): Observable<apiResultFormat> {
    return this.http.get<apiResultFormat>('assets/JSON/studentList.json').pipe(
        map((res: apiResultFormat) => {
          return res;
        })
      );
  }
  public getInstructionStatement(): Observable<apiResultFormat> {
    return this.http.get<apiResultFormat>('assets/JSON/instruction-statement.json').pipe(
        map((res: apiResultFormat) => {
          return res;
        })
      );
  }
  public getInstructionTicket(): Observable<apiResultFormat> {
    return this.http.get<apiResultFormat>('assets/JSON/instructor-ticket.json').pipe(
        map((res: apiResultFormat) => {
          return res;
        })
      );
  }
  public getInstructionPlan(): Observable<apiResultFormat> {
    return this.http.get<apiResultFormat>('assets/JSON/instruction-plan.json').pipe(
        map((res: apiResultFormat) => {
          return res;
        })
      );
  }
  public getStudentOrderHistory(): Observable<apiResultFormat> {
    return this.http.get<apiResultFormat>('assets/JSON/student-order-history.json').pipe(
        map((res: apiResultFormat) => {
          return res;
        })
      );
  }
  public getStudentRefferal(): Observable<apiResultFormat> {
    return this.http.get<apiResultFormat>('assets/JSON/student-refferal.json').pipe(
        map((res: apiResultFormat) => {
          return res;
        })
      );
  }
  public allCourseList(): Observable<courseList> {
    return this.http.get<courseList>('assets/JSON/courseList.json').pipe(
      map((res: courseList) => {
        return res;
      })
    );
  }
  public gridCourseList(): Observable<courseGrid> {
    return this.http.get<courseGrid>('assets/JSON/courseGrid.json').pipe(
      map((res: courseGrid) => {
        return res;
      })
    );
  }
  public allInstructorList(): Observable<allInstructorList> {
    return this.http
      .get<allInstructorList>('assets/JSON/allInstructorList.json')
      .pipe(
        map((res: allInstructorList) => {
          return res;
        })
      );
  }
  public allInstructorGrid(): Observable<allInstructorGrid> {
    return this.http
      .get<allInstructorGrid>('assets/JSON/allInstructorGrid.json')
      .pipe(
        map((res: allInstructorGrid) => {
          return res;
        })
      );
  }
  public instructorTicket1(): Observable<instructorTicket1> {
    return this.http
      .get<instructorTicket1>('assets/JSON/instructorTicket1.json')
      .pipe(
        map((res: instructorTicket1) => {
          return res;
        })
      );
  }
  public instructorTicket4(): Observable<instructorTicket4> {
    return this.http
      .get<instructorTicket4>('assets/JSON/instructorTicket4.json')
      .pipe(
        map((res: instructorTicket4) => {
          return res;
        })
      );
  }
  public instructorTicket2(): Observable<instructorTicket2> {
    return this.http
      .get<instructorTicket2>('assets/JSON/instructorTicket2.json')
      .pipe(
        map((res: instructorTicket2) => {
          return res;
        })
      );
  }
  public instructorTicket3(): Observable<instructorTicket3> {
    return this.http
      .get<instructorTicket3>('assets/JSON/instructorTicket3.json')
      .pipe(
        map((res: instructorTicket3) => {
          return res;
        })
      );
  }
  public latestTransactionsList(): Observable<latestTransaction> {
    return this.http
      .get<latestTransaction>('assets/JSON/latestTransaction.json')
      .pipe(
        map((res: latestTransaction) => {
          return res;
        })
      );
  }

  public InstructorWithdraw(): Observable<apiResultFormat> {
    return this.http
      .get<apiResultFormat>('assets/JSON/instructor-withdraw.json')
      .pipe(
        map((res: apiResultFormat) => {
          return res;
        })
      );
  }

  public welcomeLogin = [
    {
      img: 'assets/img/auth/auth-1.svg',
      content1: 'Welcome to',
      content2: 'Learn Complexity Courses.',
      paragraph: 'Platform designed to help organizations, educators, and learners manage, deliver, and track learning and training activities.',
    },
    {
      img: 'assets/img/auth/auth-1.svg',
      content1: 'Welcome to',
      content2: 'Learn Complexity Courses.',
      paragraph: 'Platform designed to help organizations, educators, and learners manage, deliver, and track learning and training activities.',
    },
    {
      img: 'assets/img/auth/auth-1.svg',
      content1: 'Welcome to',
      content2: 'Learn Complexity Courses.',
      paragraph: 'Platform designed to help organizations, educators, and learners manage, deliver, and track learning and training activities.',
    },
    
  ];


  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public sideBar: Array<any> = [
    {
      tittle: 'Home',
      base: 'Home', // Changed from base2 to base
      separateRoute: true,
      route: routes.home2
    }, 
    {
      tittle: 'About Us',
      base: 'about-us', // Added base
      separateRoute: true,
      route: routes.aboutUs
    }, 
    {
      tittle: 'Courses',
      base: 'courses',
      showAsTab: false,
      separateRoute: false,
      menu: [
        {
          menuValue: 'All Courses', // Parent menu item
          route: routes.courses, // Base route
          hasChildren: true, // Explicit dropdown flag (if required)
          children: [ // 👈 Nested child items
            {
              menuValue: 'Java Full Stack',
              route: routes.courses// Unique child route
            },
            {
              menuValue: 'Spring Boot Projects',
              route: routes.courses
            },
            {
              menuValue: 'HTML, CSS, Javascript',
              route: routes.courses
            }
          ]
        }
      ]
    },
    {
      tittle: 'Blog',
      base: 'blog', // Added base
      separateRoute: true,
      route: routes.blog_details
    },
    {
      tittle: 'Contact Us',
      base: 'contact-us', // Added base
      separateRoute: true,
      route: routes.contactUs
    }
  ];
}

