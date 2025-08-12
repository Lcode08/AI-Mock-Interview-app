import { Component } from '@angular/core';
import { routes } from 'src/app/shared/service/routes/routes';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: false,
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})
export class FooterComponent {
  public routes = routes;

}
