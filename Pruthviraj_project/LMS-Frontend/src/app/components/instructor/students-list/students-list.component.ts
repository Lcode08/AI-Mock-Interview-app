import { Component, OnInit } from '@angular/core';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { apiResultFormat, instructorStudentList, pageSelection, studentList } from 'src/app/models/model';
import { PaginationService, tablePageSize } from 'src/app/shared/service/custom-pagination/pagination.service';
import { DataService } from 'src/app/shared/service/data/data.service';
import { InstructorService } from 'src/app/shared/service/instructor/instructor.service';
import { routes } from 'src/app/shared/service/routes/routes';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-students-list',
  standalone: false,
  templateUrl: './students-list.component.html',
  styleUrl: './students-list.component.scss'
})
export class StudentsListComponent implements OnInit {
routes=routes
//pagination variables
public pageSize = 10;
public tableData: instructorStudentList[] = [];
public tableDataCopy: instructorStudentList[] = [];
public actualData: instructorStudentList[] = [];
public currentPage = 1;
public skip = 0;
public limit: number = this.pageSize;
public serialNumberArray: number[] = [];
public totalData = 0;       
public pageSelection: pageSelection[] = [];
dataSource!: MatTableDataSource<instructorStudentList>;
public searchDataValue = '';
constructor(
  private data: DataService,
  private router: Router,
  private pagination: PaginationService,
  private http: HttpClient,
  private instructorService: InstructorService
) {}

ngOnInit(): void {
  this.loadStudents();
}

loadStudents(): void {
  this.instructorService.getStudents()
    .subscribe({
      next: (response) => {
        if (response.success) {
          this.actualData = response.data.students;
          this.totalData = response.data.pagination.total;
          this.getTableData({ skip: 0, limit: this.pageSize });
        }
      },
      error: (error) => {
        console.error('Error loading students:', error);
      }
    });
}
private getTableData(pageOption: pageSelection): void {
  this.tableData = [];
  this.tableDataCopy = [];
  this.serialNumberArray = [];
  
  this.actualData.map((res: instructorStudentList, index: number) => {
    const serialNumber = index + 1;
    if (index >= pageOption.skip && serialNumber <= pageOption.limit) {
      res.sNo = serialNumber;
      this.tableData.push(res);
      this.tableDataCopy.push(res);
      this.serialNumberArray.push(serialNumber);
    }
  });
  
  this.dataSource = new MatTableDataSource<instructorStudentList>(this.actualData);
  this.pagination.calculatePageSize.next({
    totalData: this.totalData,
    pageSize: this.pageSize,
    tableData: this.tableData,
    tableDataCopy: this.tableDataCopy,
    serialNumberArray: this.serialNumberArray,
  });
}

public searchData(value: string): void {
  if (value == '') {
    this.tableData = this.tableDataCopy;
  } else {
    this.dataSource.filter = value.trim().toLowerCase();
    this.tableData = this.dataSource.filteredData;
  }
}

public sortData(sort: Sort) {
  const data = this.tableData.slice();

  if (!sort.active || sort.direction === '') {
    this.tableData = data;
  } else {
    this.tableData = data.sort((a, b) => {
      const aValue = (a as never)[sort.active];

      const bValue = (b as never)[sort.active];
      return (aValue < bValue ? -1 : 1) * (sort.direction === 'asc' ? 1 : -1);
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
