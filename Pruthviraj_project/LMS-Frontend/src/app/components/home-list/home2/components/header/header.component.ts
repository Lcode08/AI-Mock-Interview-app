import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { CommonService } from 'src/app/shared/service/common/common.service';
import { DataService } from 'src/app/shared/service/data/data.service';
import { SidebarService } from 'src/app/shared/service/sidebar/sidebar.service';
import { routes } from 'src/app/shared/service/routes/routes';
import { SidebarItem } from 'src/app/models/model';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent {
  public routes = routes;
  @ViewChild('stickyMenu') menuElement!: ElementRef;
  public white_bg = false;

  base = '';
  page = '';
  last = '';
  sticky = false;
  elementPosition!: number;

  sidebar: SidebarItem[] = [];

  constructor(
    private common: CommonService,
    private data: DataService,
    private sidebarService: SidebarService
  ) {
    this.common.base.subscribe((res: string) => (this.base = res));
    this.common.page.subscribe((res: string) => (this.page = res));
    this.common.last.subscribe((res: string) => (this.last = res));

    // If not needed, remove subscription as well
    // this.sidebarService.showDark.subscribe((res: string | boolean) => {
    //   ...
    // });

    this.sidebar = this.data.sideBar;
  }

  @HostListener('window:scroll', ['$event'])
  handleScroll() {
    const windowScroll = window.pageYOffset;
    if (windowScroll >= this.elementPosition) {
      this.sticky = true;
    } else {
      this.sticky = false;
    }
    this.white_bg = windowScroll !== 0;
  }

  // ngAfterViewInit() {
  //   this.elementPosition = this.menuElement.nativeElement.offsetTop;
  // }

  public toggleSidebar(): void {
    this.sidebarService.openSidebar();
  }

  public hideSidebar(): void {
    this.sidebarService.closeSidebar();
  }
}
