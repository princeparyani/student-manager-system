import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil } from 'rxjs';
import { Student } from '../../services/student';
import { title } from 'node:process';


@Component({
  selector: 'app-todo',
  imports: [
    CommonModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatTooltipModule,
    MatIconModule
  ],
  templateUrl: './todo.html',
  styleUrl: './todo.css',
})



export class Todo implements OnInit , OnDestroy{

  todos : any[] =[];

  filter : 'all' | 'active' | 'completed' = 'all';


  get filteredTodos(): any[] {
    if (!this.todos) return [];  
    
    if (this.filter === 'active') {
      return this.todos.filter(t => !t.completed);
    }
    else if (this.filter === 'completed') {
      return this.todos.filter(t => t.completed);
    }
    return this.todos;
  }

 get activeCount(): number {
    return this.todos ? this.todos.filter(t => !t.completed).length : 0;
  }

 get completedCount(): number {
    return this.todos ? this.todos.filter(t => t.completed).length : 0;
  }


  private destroy$ = new Subject<void>();

  constructor(
    private studentService : Student,
    private dialog : MatDialog,
  ) {};

  ngOnInit() {
    this.loadTodos();
  }

 loadTodos() {
    this.studentService.getTodos().pipe(
      takeUntil(this.destroy$)
    ).subscribe(todos => {
      console.log('Todos loaded:', todos);
      this.todos = todos || [];
    });
  }


  toggleComplete(todo : any) {
    const update = {...todo , completed : !todo.completed};

    this.studentService.updateTodo(todo.id, {completed : ! todo.completed}).subscribe({
      next : () => {
        todo.completed = !todo.completed
        this.showMessage(`task marked as ${todo.completed ?'completed' : 'active'}`)
      },
      error : () => this.showMessage('error while updating the task...' , 'error')
    });
  }


 openAddTodoDialog() {
  const title = prompt('Enter task title:');
  if (!title) return;
  
  const priorityOptions = ['high', 'medium', 'low'];
  const priorityInput = prompt('Choose priority (1=High, 2=Medium, 3=Low):', '2');
  
  let priority = 'medium';
  if (priorityInput === '1') priority = 'high';
  else if (priorityInput === '3') priority = 'low';
  
  const newTodo = {
    title,
    description: '',
    priority: priority,
    completed: false,
    createdAt: new Date()
  };
  
  this.studentService.addTodo(newTodo).subscribe({
    next: (todo) => {
      if (todo) {
        this.todos.push(todo);
        this.showMessage(`Task added with ${priority} priority`);
      }
    },
    error: () => this.showMessage('Error adding task', 'error')
  });
}


  editTodo(todo : any) {
    const newTitle = prompt('edit task title : ' , todo.title);


    if(newTitle && newTitle !== todo.title) {
      this.studentService.updateTodo(todo.id , {title : newTitle}).subscribe({
        next : () => {
          todo.title = newTitle
          this.showMessage('task updated ...')
        },
        error: () => this.showMessage('error in updating task' , 'error')
      });
    }
  }

  deleteTodo(id : string) {
    if(confirm('Are you sure you want to delete the todo?')) {
      this.studentService.deleteTodo(id).subscribe({
        next:() => {
          this.todos = this.todos.filter(t => t.id !== id)
          this.showMessage('the todo has been deleted...');
        },
        error : () => this.showMessage('there is an error while deleting the task' , 'error')
      });
    }
  }


  private showMessage(message : string , type : 'success' | 'error' = 'success')  {
    alert(message);

    if(type === 'success') {
      alert('it is successfull' +  message)
    }
    else {
      alert('it is not successfull' + message);
    }
  }

  ngOnDestroy(){
    this.destroy$.next();
    this.destroy$.complete();
  }
}
