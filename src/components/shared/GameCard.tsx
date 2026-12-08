/**
 * TailSpin Game Card Component
 * Visual representation of cards with thematic styling
 */

import { memo, forwardRef, type DragEvent } from 'react';
import type { Card } from '../../types/cards';
import { isDigraph, isWildcard, isScoreChanger, isGameChanger, getCardColor } from '../../types/cards';
import { useShowCardPoints } from '../../hooks';

interface GameCardProps {
  card: Card;
  size?: 'sm' | 'md' | 'lg';
  faceUp?: boolean;
  selected?: boolean;
  disabled?: boolean;
  draggable?: boolean;
  onDragStart?: (e: DragEvent<HTMLDivElement>) => void;
  onDragEnd?: (e: DragEvent<HTMLDivElement>) => void;
  onClick?: () => void;
  showPoints?: boolean;
  className?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

const CARD_SIZES = {
  sm: { width: '2.5rem', height: '3.5rem', fontSize: '0.75rem', pointSize: '0.625rem' },
  md: { width: '3.5rem', height: '4.5rem', fontSize: '1rem', pointSize: '0.75rem' },
  lg: { width: '5rem', height: '7rem', fontSize: '1.5rem', pointSize: '1rem' },
};

export const GameCard = memo(
  forwardRef<HTMLDivElement, GameCardProps>(
    (
      {
        card,
        size = 'md',
        faceUp = true,
        selected = false,
        disabled = false,
        draggable = false,
        onDragStart,
        onDragEnd,
        showPoints = true,
        className = '',
        children,
        style,
        ...props
      },
      ref
    ) => {
      const showCardPoints = useShowCardPoints();
      const dimensions = CARD_SIZES[size];
      const cardColors = getCardColor(card);
      const isDigraphCard = isDigraph(card);
      const isWild = isWildcard(card);
      const isScoreChg = isScoreChanger(card);
      const isGameChg = isGameChanger(card);
      
      // Determine display text
      let displayText = card.name;
      if (isWild) {
        displayText = card.wildcardType === 'vowel' ? 'VOWEL' :
                      card.wildcardType === 'consonant' ? 'CONS.' : 'ANY';
      }
      
      const cardStyle: React.CSSProperties = {
        width: dimensions.width,
        height: dimensions.height,
        minWidth: dimensions.width,
        minHeight: dimensions.height,
        fontSize: dimensions.fontSize,
        ...style,
      };
      
      if (!faceUp) {
        return (
          <div
            ref={ref}
            className={`
              relative rounded-lg cursor-pointer
              card-back border-2 border-wood-500
              shadow-[0_4px_14px_rgba(0,0,0,0.4)]
              ${selected ? 'ring-2 ring-gold-400 ring-offset-2 ring-offset-wood-900' : ''}
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
              ${draggable ? 'active:scale-105' : ''}
              ${className}
            `}
            style={cardStyle}
            draggable={draggable}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            {...props}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gold-400/50">
                <path d="M4 4h16v16H4z" stroke="currentColor"/>
                <path d="M8 8h8v8H8z" stroke="currentColor"/>
              </svg>
            </div>
            <div className="absolute bottom-1 right-1 text-xs text-gold-400/50">TAILSPIN</div>
          </div>
        );
      }
      
      return (
        <div
          ref={ref}
          className={`
            relative flex flex-col items-center justify-center rounded-lg cursor-pointer
            bg-card-cream border-2 shadow-lg
            ${cardColors}
            ${selected ? 'ring-2 ring-gold-400 ring-offset-2 ring-offset-wood-900 scale-[1.02] z-10' : ''}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            ${draggable ? 'active:scale-105' : ''}
            ${className}
          `}
          style={cardStyle}
          draggable={draggable}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
          {...props}
        >
          {/* Top-left: Letter/Name */}
          <div className="absolute top-1 left-1 flex items-center gap-0.5">
            <span className={`font-serif font-bold ${isDigraphCard ? 'text-wood-800' : 'text-wood-900'}`}>
              {displayText}
            </span>
            {isDigraphCard && (
              <span className="text-[0.5rem] font-medium text-wood-600 bg-gold-200 px-0.5 rounded">2</span>
            )}
          </div>
          
          {/* Center: Points */}
          {(showPoints || showCardPoints) && card.points > 0 && (
            <div className="flex items-baseline gap-0.5">
              <span className={`font-serif font-bold text-wood-800`} style={{ fontSize: dimensions.pointSize }}>
                {card.points}
              </span>
              <span className="text-[0.5rem] font-medium text-wood-600">pts</span>
            </div>
          )}
          
          {/* Bottom-right: Type indicator */}
          <div className="absolute bottom-1 right-1 flex items-center gap-0.5 text-[0.5rem] font-medium text-wood-600">
            {isWild && <span className="bg-gold-200 px-1 rounded">★</span>}
            {isScoreChg && <span className="bg-wood-200 px-1 rounded">✦</span>}
            {isGameChg && <span className="bg-felt-200 px-1 rounded">♠</span>}
          </div>
          
          {children}
        </div>
      );
    }
  )
);

GameCard.displayName = 'GameCard';

/**
 * Card back component (for deck/discard pile)
 */
export function CardBack({ size = 'md', className = '', ...props }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const dimensions = CARD_SIZES[size];
  
  return (
    <div
      className={`
        relative rounded-lg card-back border-2 border-wood-500
        shadow-[0_4px_14px_rgba(0,0,0,0.4)]
        ${className}
      `}
      style={{
        width: dimensions.width,
        height: dimensions.height,
        minWidth: dimensions.width,
        minHeight: dimensions.height,
      }}
      {...props}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gold-400/50">
          <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor"/>
          <rect x="8" y="8" width="8" height="8" rx="1" stroke="currentColor"/>
        </svg>
      </div>
      <div className="absolute bottom-1 right-1 text-xs text-gold-400/50">TAILSPIN</div>
    </div>
  );
}

/**
 * Draggable card wrapper for drag-and-drop
 * Sets up dataTransfer with card data for drag operations
 */
export function DraggableCard({ 
  card, 
  size = 'md', 
  onDragStart, 
  onDragEnd,
  onClick,
  ...props 
}: Omit<GameCardProps, 'onDragStart' | 'onDragEnd'> & { 
  onDragStart?: (e: DragEvent<HTMLDivElement>, card: Card) => void; 
  onDragEnd?: (e: DragEvent<HTMLDivElement>) => void;
  onClick?: () => void;
}) {
  const handleDragStart = (e: DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('application/json', JSON.stringify(card));
    e.dataTransfer.effectAllowed = 'move';
    onDragStart?.(e, card);
  };
  
  const handleDragEnd = (e: DragEvent<HTMLDivElement>) => {
    onDragEnd?.(e);
  };
  
  return (
    <GameCard
      card={card}
      size={size}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={onClick}
      {...props}
    />
  );
}