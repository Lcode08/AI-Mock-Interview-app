import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { ProfileService } from 'src/app/shared/service/profile/profile.service';
import { routes } from 'src/app/shared/service/routes/routes';

declare var bootstrap: any;

@Component({
    selector: 'app-instructor-settings',
    templateUrl: './instructor-settings.component.html',
    styleUrl: './instructor-settings.component.scss',
    standalone: false
})
export class InstructorSettingsComponent implements OnInit {
  public routes = routes;
  public profileForm!: FormGroup;
  public userProfile: any = {};
  public isLoading = true;
  public isSaving = false;
  public selectedFile: File | null = null;
  public previewUrl: string | null = null;

  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.loadProfile();
  }

  initializeForm(): void {
    this.profileForm = this.fb.group({
      firstName: [''],
      lastName: [''],
      username: [''],
      phoneNumber: [''],
      dateOfBirth: [''],
      gender: [''],
      bio: [''],
      address: this.fb.group({
        street: [''],
        city: [''],
        state: [''],
        country: [''],
        zipCode: ['']
      }),
      education: this.fb.array([]),
      experience: this.fb.array([]),
      skills: [[]],
      languages: [[]],
      socialLinks: this.fb.group({
        facebook: [''],
        twitter: [''],
        linkedin: [''],
        instagram: [''],
        youtube: [''],
        website: ['']
      })
    });
  }

  loadProfile(): void {
    this.profileService.getProfile().subscribe({
      next: (response) => {
        if (response.success) {
          this.userProfile = response.data;
          this.populateForm();
          this.previewUrl = this.userProfile.profilePicture;
        }
      },
      error: (error) => {
        console.error('Error loading profile:', error);
        this.showToast('Error loading profile', 'error');
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  populateForm(): void {
    // Format date for input
    const formatDate = (date: string) => {
      if (!date) return '';
      return new Date(date).toISOString().split('T')[0];
    };

    this.profileForm.patchValue({
      firstName: this.userProfile.firstName || '',
      lastName: this.userProfile.lastName || '',
      username: this.userProfile.username || '',
      phoneNumber: this.userProfile.phoneNumber || '',
      dateOfBirth: formatDate(this.userProfile.dateOfBirth),
      gender: this.userProfile.gender || '',
      bio: this.userProfile.bio || '',
      address: {
        street: this.userProfile.address?.street || '',
        city: this.userProfile.address?.city || '',
        state: this.userProfile.address?.state || '',
        country: this.userProfile.address?.country || '',
        zipCode: this.userProfile.address?.zipCode || ''
      },
      skills: this.userProfile.skills || [],
      languages: this.userProfile.languages || [],
      socialLinks: {
        facebook: this.userProfile.socialLinks?.facebook || '',
        twitter: this.userProfile.socialLinks?.twitter || '',
        linkedin: this.userProfile.socialLinks?.linkedin || '',
        instagram: this.userProfile.socialLinks?.instagram || '',
        youtube: this.userProfile.socialLinks?.youtube || '',
        website: this.userProfile.socialLinks?.website || ''
      }
    });

    // Populate education array
    const educationArray = this.profileForm.get('education') as FormArray;
    educationArray.clear();
    if (this.userProfile.education) {
      this.userProfile.education.forEach((edu: any) => {
        educationArray.push(this.createEducationGroup(edu));
      });
    }

    // Populate experience array
    const experienceArray = this.profileForm.get('experience') as FormArray;
    experienceArray.clear();
    if (this.userProfile.experience) {
      this.userProfile.experience.forEach((exp: any) => {
        experienceArray.push(this.createExperienceGroup(exp));
      });
    }
  }

  createEducationGroup(education?: any): FormGroup {
    return this.fb.group({
      _id: [education?._id || ''],
      degree: [education?.degree || '', Validators.required],
      university: [education?.university || '', Validators.required],
      fromDate: [education?.fromDate ? new Date(education.fromDate).toISOString().split('T')[0] : ''],
      toDate: [education?.toDate ? new Date(education.toDate).toISOString().split('T')[0] : ''],
      description: [education?.description || '']
    });
  }

  createExperienceGroup(experience?: any): FormGroup {
    return this.fb.group({
      _id: [experience?._id || ''],
      company: [experience?.company || '', Validators.required],
      position: [experience?.position || '', Validators.required],
      fromDate: [experience?.fromDate ? new Date(experience.fromDate).toISOString().split('T')[0] : ''],
      toDate: [experience?.toDate ? new Date(experience.toDate).toISOString().split('T')[0] : ''],
      description: [experience?.description || ''],
      isCurrentJob: [experience?.isCurrentJob || false]
    });
  }

  get educationArray(): FormArray {
    return this.profileForm.get('education') as FormArray;
  }

  get experienceArray(): FormArray {
    return this.profileForm.get('experience') as FormArray;
  }

  addEducation(): void {
    this.educationArray.push(this.createEducationGroup());
  }

  removeEducation(index: number): void {
    this.educationArray.removeAt(index);
  }

  addExperience(): void {
    this.experienceArray.push(this.createExperienceGroup());
  }

  removeExperience(index: number): void {
    this.experienceArray.removeAt(index);
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        this.showToast('Please select a valid image file (JPEG, PNG, GIF)', 'error');
        return;
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.showToast('File size should be less than 5MB', 'error');
        return;
      }

      this.selectedFile = file;

      // Create preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.previewUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  uploadProfilePicture(): void {
    if (!this.selectedFile) return;

    this.profileService.uploadProfilePicture(this.selectedFile).subscribe({
      next: (response) => {
        if (response.success) {
          this.userProfile.profilePicture = response.data.profilePicture;
          this.previewUrl = response.data.profilePicture;
          this.selectedFile = null;
          this.showToast('Profile picture updated successfully!', 'success');
        }
      },
      error: (error) => {
        console.error('Error uploading profile picture:', error);
        this.showToast('Failed to upload profile picture', 'error');
      }
    });
  }

  onSubmit(): void {
    if (this.profileForm.valid) {
      this.isSaving = true;
      const formData = this.profileForm.value;

      // Update fullName based on firstName and lastName
      if (formData.firstName || formData.lastName) {
        formData.fullName = `${formData.firstName || ''} ${formData.lastName || ''}`.trim();
      }

      this.profileService.updateProfile(formData).subscribe({
        next: (response) => {
          if (response.success) {
            this.userProfile = response.data;
            this.showToast('Profile updated successfully!', 'success');
          }
        },
        error: (error) => {
          console.error('Error updating profile:', error);
          this.showToast('Failed to update profile', 'error');
        },
        complete: () => {
          this.isSaving = false;
        }
      });
    } else {
      this.showToast('Please fill in all required fields', 'error');
    }
  }

  private showToast(message: string, type: 'success' | 'error'): void {
    // You can implement a toast service here
    // For now, using simple alert
    if (type === 'success') {
      alert('✅ ' + message);
    } else {
      alert('❌ ' + message);
    }
  }
}
