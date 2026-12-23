import React from 'react';
import { Link } from 'react-router-dom';
import { parsePreview } from './report';

const PlayerRow = ({ player }) => {
  const { school, height, weight } = parsePreview(player.playerpage_prev);

  return (
    <li className="border-b border-line">
      <Link
        to={`/player?id=${player.id}`}
        state={{ fromBoard: true }}
        className="group grid min-h-[76px] grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-x-4 no-underline hover:bg-surface sm:min-h-[84px] sm:grid-cols-[4.5rem_minmax(0,1fr)_4rem_4.5rem_5rem] sm:gap-x-6 sm:pr-4"
      >
        <span className="display text-4xl leading-none tabular-nums sm:pl-2 sm:text-5xl">
          {player.score ?? '–'}
        </span>
        <span className="min-w-0 py-2">
          <span className="block text-xl font-bold leading-tight tracking-tight underline-offset-4 group-hover:underline sm:truncate sm:text-2xl">{player.name}</span>
          <span className="mt-0.5 block truncate text-muted">{school}</span>
        </span>
        <span className="pr-2 text-lg font-bold sm:pr-0">{player.position}</span>
        <span className="hidden text-right text-lg tabular-nums sm:block">{height}</span>
        <span className="hidden whitespace-nowrap text-right text-lg tabular-nums sm:block">{weight}</span>
      </Link>
    </li>
  );
};

export default PlayerRow;
