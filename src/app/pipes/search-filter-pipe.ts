import { Pipe, PipeTransform } from '@angular/core';
import { Student } from '../services/student';

@Pipe({
  name: 'searchFilter',
  standalone : true,
  pure : true
})
export class SearchFilterPipe implements PipeTransform {

  transform(
    student : Student[],
    searchTerm : string,
    filterBy : string = 'name'
  ) : Student[]{

    if(!searchTerm || !student)  {
      return student;
    }
    searchTerm = searchTerm.toLowerCase().trim();
return student.filter(std => {
      switch(filterBy) {
        case 'name':
          return std.fullName.toLowerCase().includes(searchTerm);
          
        case 'email':
          return std.email.toLowerCase().includes(searchTerm);
          
        case 'course':
          return std.course.toLowerCase().includes(searchTerm);
          
        case 'all':
          return std.fullName.toLowerCase().includes(searchTerm) ||
                 std.email.toLowerCase().includes(searchTerm) ||
                 std.course.toLowerCase().includes(searchTerm) ||
                 std.contact.includes(searchTerm);
                 
        default:
          return std.fullName.toLowerCase().includes(searchTerm);
      }
    });
  }

}
