/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Saludo del dashboard, según la hora, con las mismas expresiones y horas que enseña la clase 1 (regla estilo-saludos).
 */

import React from 'react';
import { greetingForHour } from '../utils/lessons/lesson1';

interface GreetingProps {
  studentName: string;
  className: string;
}

export const Greeting: React.FC<GreetingProps> = ({ studentName, className }) => {
  const greeting = greetingForHour(new Date().getHours()).eu;
  return (
    <h1 className={`font-rounded font-semibold line-clamp-2 ${className}`}>
      <span lang="eu">{studentName ? greeting.replace('!', `, ${studentName}!`) : greeting}</span>
    </h1>
  );
};
