import {
  ChangeDetectorRef,
  Component,
  Input,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import { strLowOrUp, Range} from '../../../../../interface/data.model';
import {
  ScoProperties,
  SelectSCOService,
  SelectOriginsService,
  SourceFileService,
} from '../../../source-file/source-file.service';
import { Observable, take } from 'rxjs';
import { MatTooltip } from '@angular/material/tooltip';
import { ReportService, Trace } from '../../../../report.service';

@Component({
  selector: 'app-origins, [app-origins]',
  templateUrl: './origins.component.html',
  styleUrls: ['./origins.component.scss'],
  imports: [MatTooltip],
})
export class OriginsComponent implements OnInit {
  private sourceFileService = inject(SourceFileService);
  private selectSCOService = inject(SelectSCOService);
  private selectOriginsService = inject(SelectOriginsService);
  private changeDetectorRef = inject(ChangeDetectorRef);
  private reportService = inject(ReportService);

  @Input() scoId: string;
  @Input() scoKind: string;
  @Input() scoText: string;
  @Input() scoRange: Range;
  @Input() origins: string[];
  @Input() line: string;

  originFiles$: Observable<Iterable<[string, string]>>;
  solvedOrigins: string[];
  
  solveOriginNames(): string[] {
    let originFilenames: string[] = [];
    for (const id of this.origins) {
      this.originFiles$.pipe(take(1)).subscribe (associations => {
        for (const [fileId, fileName] of associations) {
          if (fileId == id) {
            originFilenames.push (fileName);
          }
        }
      })
    }
    return originFilenames;
  }

  sco$: Observable<ScoProperties>;
  strLowOrUp = strLowOrUp;

  // Suffix indicating whether the origins have been selected or not
  selectedSuffix = '';

  hasOrigins(): boolean {
    return this.origins && this.origins.length > 0;
  }

 showText(): void {
    this.sco$.pipe(take(1)).subscribe((sco: ScoProperties) => {
      this.selectSCOService.emitSelectSCOEvent(sco.range);
    });
  }

  ngOnInit(): void {
    this.sco$ = this.sourceFileService.getSCO(Number(this.scoId));
    this.selectOriginsService
      .selectOriginsEventListener()
      .subscribe(([line, origins]: [string, string[]]) => {
        if (line == this.line) {
          this.selectedSuffix = '-selected';
        } else {
          this.selectedSuffix = '';
        }
        this.changeDetectorRef.markForCheck();
      });
    const reportService = this.reportService;
    this.originFiles$ = reportService.getOriginFiles();
    this.solvedOrigins = this.solveOriginNames();
  }

  /* Hovering a tooltip triggers the change detection. This is a workaround for
    it. For more information, see
    https://github.com/angular/components/issues/10306#issuecomment-1206204298 */
  @ViewChild(MatTooltip)
  set matTooltip(v: MatTooltip) {
    if (v){
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (v as any)._viewContainerRef;
    }
  }

  onSelectOrigins(event): void {
    // Avoid triggering the line selection in addition to the violation selection
    event.stopPropagation();
    this.selectOriginsService.emitSelectOriginsEvent(
      this.scoId,
      this.scoKind,
      this.scoText,
      this.scoRange,
      this.origins,
      this.line,
    );
  }
}
