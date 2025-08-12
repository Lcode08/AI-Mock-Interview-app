import { Component } from '@angular/core';
import { Editor, Toolbar } from 'ngx-editor';
import lgZoom from 'lightgallery/plugins/zoom';
import lgVideo from 'lightgallery/plugins/video';
import { LightGallery } from 'lightgallery/lightgallery';
import { routes } from 'src/app/shared/service/routes/routes';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { CourseService } from 'src/app/shared/service/course/course.service';



@Component({
  selector: 'app-add-course',
  standalone: false,
  templateUrl: './add-course.component.html',
  styleUrl: './add-course.component.scss'
})


export class AddCourseComponent {
  routes = routes;
  public selectedFieldSet = [0];
  tags = ['Red', 'Black'];
  editor!: Editor;
  editor1!: Editor;
  courseForm = {
  title: '',
  category: '',
  level: '',
  shortDescription: '',
  description: '',
  learnings: [],
  requirements: [],
  featured: false,
  curriculum: [],
  faqs: [],
  tags: [],
  messageToReviewer: '',
  contentRightsConfirmed: false,
  pricing: {
    isFree: false,
    price: 0,
    hasDiscount: false,
    discountPrice: 0,
    expiryType: 'lifetime',
    expiryMonths: 0
  }
};
thumbnailFile?: File;
videoFile?: File;
isSubmitting = false; // Add this flag to your component class
  // New properties for image and video previews
  thumbnailPreview: string | null = null;
  videoPreview: SafeUrl | null = null;
  
  toolbar: Toolbar = [
    ['bold', 'italic', 'format_clear'],
    ['underline', 'strike'],
    [{ heading: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] }],
    ['image'],
    ['link'],
  ];
  
  formData: any[] = []; // Initialize with an empty object to start with one row
  
  constructor(private sanitizer: DomSanitizer,private courseService:CourseService) {}
  
 // Update existing methods
onThumbnailSelect(event: any): void {
  const file = event.target.files[0];
  if (file) {
      if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
          alert('Invalid file type. Please upload an image.');
          return;
      }
      if (file.size > 2 * 1024 * 1024) { // 2MB
          alert('File size exceeds 2MB limit.');
          return;
      }
      this.thumbnailFile = file; 
      const reader = new FileReader();
      reader.onload = (e: any) => {
          this.thumbnailPreview = e.target.result;
      };
      reader.readAsDataURL(file);
  }
}
onVideoSelect(event: any): void {
  const file = event.target.files[0];
  if (file) {
      if (!['video/mp4', 'video/quicktime', 'video/x-msvideo'].includes(file.type)) {
          alert('Invalid file type. Please upload a video.');
          return;
      }
      if (file.size > 500 * 1024 * 1024) { // 500MB
          alert('File size exceeds 500MB limit.');
          return;
      }
      this.videoFile = file;
      const fileUrl = URL.createObjectURL(file);
      this.videoPreview = this.sanitizer.bypassSecurityTrustUrl(fileUrl);
  }
}
  
  addNewRow() {
    this.formData.push({});
  }

  // Add these methods to your component class
removeThumbnail(): void {
  this.thumbnailPreview = null;
  // You might want to clear the form control value here
}



removeVideo(): void {
  if (this.videoPreview) {
      URL.revokeObjectURL(this.videoPreview.toString());
  }
  this.videoPreview = null;
  // You might want to clear the form control value here
}
  
  removeRow(index: number) {
    this.formData.splice(index, 1);
  }
  
  trackByIndex(index: number, item: any) {
    return index;
  }
  
  ngOnInit(): void {
    this.editor = new Editor();
    this.editor1 = new Editor();
  }
  
  ngOnDestroy(): void {
    // Clean up any Bootstrap modal backdrops
    const backdrop = document.querySelector('.modal-backdrop');
    if (backdrop) {
      backdrop.remove();
    }
    document.body.classList.remove('modal-open');
    // Destroy editors and clean up video URL
    this.editor.destroy();
    this.editor1.destroy();
    if (this.videoPreview) {
      URL.revokeObjectURL(this.videoPreview.toString());
    }
  }
  
  settings = {
    counter: false,
    plugins: [lgZoom, lgVideo],
  };
  
  private lightGallery!: LightGallery;
  private needRefresh = false;
  
  ngAfterViewChecked(): void {
    if (this.needRefresh) {
      this.lightGallery.refresh();
      this.needRefresh = false;
    }
  }
  
  onInit = (detail: { instance: LightGallery }): void => {
    this.lightGallery = detail.instance;
  };

  // Add submission handler
  submitCourse(): void {
    if (this.isSubmitting) return; // Prevent multiple calls
    this.isSubmitting = true;
  
    this.courseService.saveCourse(
      this.courseForm,
      this.thumbnailFile,
      this.videoFile
    ).subscribe({
      next: (response: any) => {
        console.log("courses added"); // ✅ Only logs once per successful submit
        this.isSubmitting = false;
        // You can reset the form or navigate as needed here
      },
      error: (err: any) => {
        console.error('Course submission failed', err);
        this.isSubmitting = false;
      }
    });
  }
  
}