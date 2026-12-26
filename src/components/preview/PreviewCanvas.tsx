import React, { useState } from 'react';
import {
  TransformWrapper,
  TransformComponent,
  useControls,
} from 'react-zoom-pan-pinch';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Mouse,
  SplitSquareVertical,
  SlidersHorizontal,
  LayoutTemplate,
} from 'lucide-react';
import {
  Button,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Separator,
} from '@/components/ui/primitives';
import { ResumeSheet } from '@/components/preview/ResumeSheet';
import { ControlsSheet } from '@/components/controls/ControlsSheet';
import { TemplatePicker } from '@/components/controls/TemplatePicker';
import { useLanguage } from '@/context/LanguageContext';
import { usePdfSettingsStore } from '@/store/useResumeStore';
import { useWindowSize } from '@/lib/utils';

interface CanvasFloatingToolbarProps {
  wheelMode: 'pan' | 'zoom';
  onToggleWheelMode: () => void;
  onOpenControls: () => void;
}

function CanvasFloatingToolbar({
  wheelMode,
  onToggleWheelMode,
  onOpenControls,
}: CanvasFloatingToolbarProps) {
  const { zoomIn, zoomOut, resetTransform, centerView } = useControls();
  const { pdfSettings, updatePdfSettings } = usePdfSettingsStore();
  const { t } = useLanguage();
  const [templateMenuOpen, setTemplateMenuOpen] = useState(false);

  return (
    <div className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-background/95 px-2.5 py-1.5 shadow-lg backdrop-blur">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-full"
        tooltipContent={t('canvas.zoomIn')}
        onClick={() => zoomIn(0.15)}
      >
        <ZoomIn className="h-4 w-4" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-full"
        tooltipContent={t('canvas.zoomOut')}
        onClick={() => zoomOut(0.15)}
      >
        <ZoomOut className="h-4 w-4" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-full"
        tooltipContent={t('canvas.resetZoom')}
        onClick={() => resetTransform()}
      >
        <RotateCcw className="h-4 w-4" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 rounded-full"
        tooltipContent={t('canvas.centerView')}
        onClick={() => centerView()}
      >
        <Maximize2 className="h-4 w-4" />
      </Button>

      <Separator orientation="vertical" className="mx-1 h-4" />

      <Button
        type="button"
        variant={wheelMode === 'pan' ? 'secondary' : 'ghost'}
        size="icon"
        className="h-8 w-8 rounded-full"
        tooltipContent={
          wheelMode === 'pan'
            ? t('canvas.scrollToPan')
            : t('canvas.scrollToZoom')
        }
        onClick={onToggleWheelMode}
      >
        <Mouse className="h-4 w-4" />
      </Button>

      <Button
        type="button"
        variant={pdfSettings.pageBreakLine ? 'secondary' : 'ghost'}
        size="icon"
        className="h-8 w-8 rounded-full"
        tooltipContent={
          pdfSettings.pageBreakLine
            ? t('canvas.hidePageBreak')
            : t('canvas.showPageBreak')
        }
        onClick={() =>
          updatePdfSettings({ pageBreakLine: !pdfSettings.pageBreakLine })
        }
      >
        <SplitSquareVertical className="h-4 w-4" />
      </Button>

      <Separator orientation="vertical" className="mx-1 h-4" />

      <Popover open={templateMenuOpen} onOpenChange={setTemplateMenuOpen}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-testid="canvas-templates-btn"
            className="h-8 gap-1.5 rounded-full px-3 text-xs"
          >
            <LayoutTemplate className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t('canvas.templates')}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent side="top" align="center" sideOffset={10} className="w-80 p-3">
          <div className="space-y-2.5">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold">{t('controls.cvTemplate')}</p>
              <p className="text-[11px] text-muted-foreground">
                {t('controls.cvTemplateDesc')}
              </p>
            </div>
            <TemplatePicker onSelect={() => setTemplateMenuOpen(false)} />
          </div>
        </PopoverContent>
      </Popover>

      <Button
        type="button"
        variant="default"
        size="sm"
        className="h-8 gap-1.5 rounded-full px-3 text-xs"
        onClick={onOpenControls}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>{t('canvas.controls')}</span>
      </Button>
    </div>
  );
}

export interface PreviewCanvasProps {
  sheetRef?: React.RefObject<HTMLDivElement>;
}

export function PreviewCanvas({ sheetRef }: PreviewCanvasProps) {
  const { width } = useWindowSize();
  const safeWidth = width ?? 1280;
  const [wheelMode, setWheelMode] = useState<'pan' | 'zoom'>('pan');
  const [controlsOpen, setControlsOpen] = useState(false);

  const initialScale =
    safeWidth < 640 ? 0.42 : safeWidth < 1024 ? 0.58 : safeWidth < 1440 ? 0.68 : 0.78;

  return (
    <div className="relative flex h-full w-full flex-1 flex-col overflow-hidden bg-muted/40">
      <TransformWrapper
        initialScale={initialScale}
        minScale={0.3}
        maxScale={2}
        centerOnInit
        limitToBounds={false}
        wheel={{
          wheelDisabled: wheelMode === 'pan',
          step: 0.08,
        }}
        panning={{
          wheelPanning: wheelMode === 'pan',
          velocityDisabled: false,
        }}
      >
        <TransformComponent
          wrapperStyle={{
            width: '100%',
            height: '100%',
          }}
          contentStyle={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            padding: '48px 32px 110px 32px',
          }}
        >
          <ResumeSheet ref={sheetRef} mode="preview" />
        </TransformComponent>

        <CanvasFloatingToolbar
          wheelMode={wheelMode}
          onToggleWheelMode={() =>
            setWheelMode((prev) => (prev === 'pan' ? 'zoom' : 'pan'))
          }
          onOpenControls={() => setControlsOpen(true)}
        />
      </TransformWrapper>

      <ControlsSheet open={controlsOpen} onOpenChange={setControlsOpen} />
    </div>
  );
}
