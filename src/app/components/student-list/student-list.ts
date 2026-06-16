import { ChangeDetectorRef, Component, computed, OnDestroy, OnInit, signal, TemplateRef, ViewChild, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Student } from '../../services/student';
import { AddEditStudent } from '../add-edit-students/add-edit-students';
import { catchError, debounceTime, distinctUntilChanged, switchMap, take, takeUntil } from 'rxjs/operators';
import { of, Subject } from 'rxjs';
import { SerachBar } from '../serach-bar/serach-bar';
import { SearchFilterPipe } from '../../pipes/search-filter-pipe';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { StudentPerformanceComponent } from '../student-performance/student-performance';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { BackButton } from '../back-button/back-button';


interface searchPayload {
  term: string;
  filter: string;
}


@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDialogModule,
    AddEditStudent,
    SerachBar,
    SearchFilterPipe,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    BackButton
  ],
  templateUrl: './student-list.html',
  styleUrl: './student-list.css',
})


export class StudentList implements OnInit, OnDestroy {


  pageSize = signal<number>(10);
  currentPage = signal<number>(0);
  pageSizeOption = [5, 10, 25, 50];


  students: WritableSignal<Student[]> = signal([]);
  searchterm: WritableSignal<string> = signal('');
  searchFilter: WritableSignal<string> = signal('all');
  isLoading: WritableSignal<boolean> = signal(false);



  displayedColumns: string[] = [
    'fullName',
    'email',
    'contact',
    'course',
    'status',
    'actions'
  ];

  // dataSource = new MatTableDataSource<any>([]);
  selectedStudent: any = null;

  @ViewChild('sandipPandya') dialogTemplate!: TemplateRef<any>;
  dialogRef?: MatDialogRef<any>;

  // For cleanup
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<searchPayload>();

  // computed paginated 

  paginatedStudents = computed(() => {
    const filtered = this.filteredStudents();
    const start = this.currentPage() * this.pageSize();
    const end = start + this.pageSize();
    return filtered.slice(start, end);
  });


  // this is count for total students

  totalcount = computed(() => this.filteredStudents().length);


  constructor(
    private studentService: Student,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    //  private searchFilterPipe: SearchFilterPipe
  ) { }

  ngOnInit(): void {
    this.getStudentData();

    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged((prev, curr) =>
        prev.term === curr.term && prev.filter === curr.filter
      ),
      switchMap(({ term, filter }) => {
        //  switchMap cancels previous HTTP request and makes new one
        if (!term.trim()) {

          return this.studentService.getStudentsList();
        }

        return this.studentService.searchStudents(term, filter).pipe(
          catchError(err => {
            console.error('Search error:', err);
            return of([]);
          })
        );
      }),
      takeUntil(this.destroy$)
    ).subscribe(results => {
      this.studentListData.data = [...results];
      this.students.set([...results]);
      this.cdr.detectChanges();
    });
  }



  filteredStudents = computed(() => {

    const term = this.searchterm().toLowerCase();
    const filter = this.searchFilter();
    const allStudents = this.students();



    if (!term) {
      return allStudents;
    }


    return allStudents.filter(student => {
      switch (filter) {
        case 'name':
          return student.fullName?.toLowerCase().includes(term);
        case 'email':
          return student.email?.toLowerCase().includes(term);
        case 'course':
          return student.course?.toLowerCase().includes(term);
        case 'all':
        default:
          return student.fullName?.toLowerCase().includes(term) ||
            student.email?.toLowerCase().includes(term) ||
            student.course?.toLowerCase().includes(term) ||
            student.contact?.includes(term);
      }
    });
  });



  studentListData = new MatTableDataSource<any>([]);

  getStudentData() {
    this.isLoading.set(true);
    this.studentService.getStudentsList().subscribe({
      next: (res) => {
        this.students.set([...res]);
        this.studentListData.data = [...res];
        this.isLoading.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.isLoading.set(false);
      }
    });
  }

  test() {

    this.studentService.getStudentsList().subscribe({
      next: (res) => {
        this.students.set([...res]);
        this.studentListData.data = [...res];
        this.cdr.detectChanges();
        this.closePopup();
      },
      error: (err) => {
        console.error(err);
        this.closePopup();
      }
    });
  }


  onEdit(student: any) {
    this.selectedStudent = student;
    this.openStudentPopup();
  }

  // it will clear and add all
  openAddStudentPopup() {
    this.selectedStudent = null;
    this.openStudentPopup();
  }


  openStudentPopup() {
    this.dialogRef = this.dialog.open(this.dialogTemplate, {
      width: '100vw',
      height: '150vh',
      maxWidth: '150vw',
      maxHeight: '150vh',
      disableClose: true,
    });

    this.dialogRef.afterClosed().subscribe(() => {


      this.selectedStudent = null;
      this.dialogRef = undefined;
    });
  }

  onPageChange(event: PageEvent) {
    this.pageSize.set(event.pageSize);
    this.currentPage.set(event.pageIndex);
  }

  onSearch(event: any): void {
    const searchTerm = typeof event === 'string' ? event : event?.target?.value || '';
    console.log('received search from child:', searchTerm);

    this.searchSubject.next({
      term: searchTerm,
      filter: this.searchFilter()
    });

    // this.searchterm.set(searchTerm);
    // this.cdr.detectChanges();
  }


  onFilterChange(event: any): void {
    const filterValue = typeof event === 'string' ? event : event?.value || 'all';
    console.log('filter changed:', filterValue);
    this.searchFilter.set(filterValue);
    this.searchSubject.next({
      term: this.searchterm(),
      filter: filterValue
    })
    this.cdr.detectChanges();
  }


  onClearSearch(): void {
    console.log('the data has been deleted ...');
    this.searchterm.set('');
    this.searchSubject.next({
      term: '',
      filter: this.searchFilter()
    })
  }


  onDelete(id: string): void {
    this.studentService.onDelete(id).subscribe({
      next: () => {
        const filtered = this.students().filter((s: any) => s.id !== id);
        this.students.set([...filtered]);
        this.studentListData.data = [...filtered];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error deleting student:', err);
      }
    });
  }


  viewPerformance(student: any) {
    this.dialog.open(StudentPerformanceComponent, {
      width: '90vw',
      maxWidth: '1200px',
      maxHeight: '90vh',
      data: {
        studentId: student.id,
        studentName: student.fullName,
        course: student.course
      }
    });
  }

  closePopup() {
    if (this.dialogRef) {
      this.dialogRef.close(true);
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}