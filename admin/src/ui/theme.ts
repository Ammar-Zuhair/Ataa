import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import tokens from '../tokens.json';

export const colors = tokens.color;

export const palette = tokens.expressive;

export const number = (value: string | number) =>
  new Intl.NumberFormat('ar-YE').format(BigInt(value));

export type Mode =
  | 'ready'
  | 'loading'
  | 'empty'
  | 'offline'
  | 'error'
  | 'expired'
  | 'conflict'
  | 'forbidden';

export type Campaign = {
  id: string;
  number: string;
  title: string;
  location: string;
  story: string;
  target: string;
  confirmed: string;
  remaining: string;
  surplus: string;
  funding: string;
  fulfillment: string;
  count: number;
};

export type IconName = React.ComponentProps<typeof Ionicons>['name'];
