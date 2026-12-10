/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Crop,
  FileCode,
  FileImage,
  Frame,
  Grid,
  Image,
  Layers,
  Music,
  Paintbrush,
  Palette,
  PenTool,
  Scissors,
  Shapes,
  Shield,
  Shirt,
  Sliders,
  Sparkles,
  Sticker,
  Type,
  User,
  Wand2,
  Wrench,
} from 'lucide-react';
import type { ToolItem } from '../data/types';

export function isCreatorTool(tool?: Pick<ToolItem, 'gameId' | 'creatorHub'> | null): boolean {
  if (!tool) return false;
  return tool.creatorHub === true || tool.gameId === 'creator-tools';
}

interface CreatorToolIconProps {
  iconName?: string;
  className?: string;
}

export function CreatorToolIcon({ iconName, className = 'w-4 h-4' }: CreatorToolIconProps) {
  switch ((iconName || '').trim()) {
    case 'User':
      return <User className={className} aria-hidden="true" />;
    case 'Shirt':
      return <Shirt className={className} aria-hidden="true" />;
    case 'Paintbrush':
    case 'Brush':
      return <Paintbrush className={className} aria-hidden="true" />;
    case 'Image':
    case 'FileImage':
      return <Image className={className} aria-hidden="true" />;
    case 'ImageFile':
      return <FileImage className={className} aria-hidden="true" />;
    case 'Layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'Crop':
      return <Crop className={className} aria-hidden="true" />;
    case 'Scissors':
      return <Scissors className={className} aria-hidden="true" />;
    case 'Wand2':
      return <Wand2 className={className} aria-hidden="true" />;
    case 'Type':
      return <Type className={className} aria-hidden="true" />;
    case 'Music':
      return <Music className={className} aria-hidden="true" />;
    case 'Sliders':
      return <Sliders className={className} aria-hidden="true" />;
    case 'Grid':
      return <Grid className={className} aria-hidden="true" />;
    case 'Frame':
      return <Frame className={className} aria-hidden="true" />;
    case 'PenTool':
      return <PenTool className={className} aria-hidden="true" />;
    case 'Shield':
      return <Shield className={className} aria-hidden="true" />;
    case 'Sticker':
      return <Sticker className={className} aria-hidden="true" />;
    case 'Shapes':
      return <Shapes className={className} aria-hidden="true" />;
    case 'FileCode':
      return <FileCode className={className} aria-hidden="true" />;
    case 'Sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'Wrench':
      return <Wrench className={className} aria-hidden="true" />;
    case 'Palette':
    default:
      return <Palette className={className} aria-hidden="true" />;
  }
}
