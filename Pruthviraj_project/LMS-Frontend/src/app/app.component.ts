import { Component, OnInit } from '@angular/core';
import { CommonService } from './shared/service/common/common.service';
import { AuthService } from './shared/service/auth/auth.service';
import { url } from './models/model';
import { NavigationEnd, Router, Event as RouterEvent } from '@angular/router';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    standalone: false
})
export class AppComponent implements OnInit {
  title = 'Learn-Complexity';
  public base = '';
  public page = '';
  public last = '';

  constructor(
    private common: CommonService, 
    private Router: Router,
    private authService: AuthService
  ) {
    this.common.base.subscribe((base: string) => {
      this.base = base;
    });
    this.common.page.subscribe((page: string) => {
      this.page = page;
    });
    this.common.last.subscribe((last: string) => {
      this.last = last;
    });
    this.Router.events.subscribe((data: RouterEvent) => {
      if (data instanceof NavigationEnd) {
        this.getRoutes(Router);
      }
    });
    this.getRoutes(this.Router);
  }

  ngOnInit(): void {
    // Initialize auth service to load stored user data
    this.authService.loadStoredUser();
  }
  private getRoutes(data: url): void {
    const splitVal = data.url.split('/');
    this.common.base.next(splitVal[1]);
    this.common.page.next(splitVal[2]);
    this.common.last.next(splitVal[3]);
  }
}
