// ============================================================
// 碰撞检测系统
// ============================================================

import type { Position, BulletInstance, PlayerState, CollisionResult } from '@/types/game.types'
import { getBulletConfig } from '@/config/bullets.config'

export class CollisionSystem {
  private playerRadius = 15 // 玩家碰撞半径

  // 检测玩家与单个弹幕的碰撞
  checkPlayerBulletCollision(
    playerPos: Position,
    bullet: BulletInstance,
  ): CollisionResult | null {
    const bulletConfig = getBulletConfig(bullet.configId)
    if (!bulletConfig) return null

    const dx = playerPos.x - bullet.position.x
    const dy = playerPos.y - bullet.position.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    const collisionDistance = this.playerRadius + bulletConfig.size / 2

    if (distance < collisionDistance) {
      return {
        playerId: 'player',
        bulletId: bullet.id,
        bulletConfigId: bullet.configId,
        damage: bulletConfig.damage,
        effects: bulletConfig.effects?.map((e) => ({
          type: e.type,
          startTime: performance.now(),
          duration: e.duration || 0,
          value: e.value,
        })) || [],
      }
    }

    return null
  }

  // 批量检测玩家与所有弹幕的碰撞
  checkAllCollisions(
    player: PlayerState,
    bullets: BulletInstance[],
  ): CollisionResult[] {
    const results: CollisionResult[] = []

    // 如果玩家处于无敌状态，跳过碰撞检测
    if (player.invincibleUntil > performance.now()) {
      return results
    }

    for (const bullet of bullets) {
      const result = this.checkPlayerBulletCollision(player.position, bullet)
      if (result) {
        results.push(result)
      }
    }

    return results
  }

  // 检测点是否在圆内
  isPointInCircle(point: Position, center: Position, radius: number): boolean {
    const dx = point.x - center.x
    const dy = point.y - center.y
    return dx * dx + dy * dy <= radius * radius
  }

  // 检测两个圆是否相交
  areCirclesColliding(
    pos1: Position,
    radius1: number,
    pos2: Position,
    radius2: number,
  ): boolean {
    const dx = pos1.x - pos2.x
    const dy = pos1.y - pos2.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    return distance < radius1 + radius2
  }

  // 检测点是否在矩形内
  isPointInRect(
    point: Position,
    rectX: number,
    rectY: number,
    rectWidth: number,
    rectHeight: number,
  ): boolean {
    return (
      point.x >= rectX &&
      point.x <= rectX + rectWidth &&
      point.y >= rectY &&
      point.y <= rectY + rectHeight
    )
  }

  // 获取两点之间的距离
  getDistance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x
    const dy = pos1.y - pos2.y
    return Math.sqrt(dx * dx + dy * dy)
  }

  // 获取从一点到另一点的方向向量（归一化）
  getDirection(from: Position, to: Position): Position {
    const dx = to.x - from.x
    const dy = to.y - from.y
    const length = Math.sqrt(dx * dx + dy * dy)

    if (length === 0) {
      return { x: 0, y: -1 } // 默认向上
    }

    return {
      x: dx / length,
      y: dy / length,
    }
  }

  // 检测弹幕是否在屏幕外
  isBulletOutOfBounds(
    bullet: BulletInstance,
    canvasWidth: number,
    canvasHeight: number,
    margin: number = 50,
  ): boolean {
    return (
      bullet.position.x < -margin ||
      bullet.position.x > canvasWidth + margin ||
      bullet.position.y < -margin ||
      bullet.position.y > canvasHeight + margin
    )
  }

  // 设置玩家碰撞半径
  setPlayerRadius(radius: number) {
    this.playerRadius = radius
  }

  getPlayerRadius(): number {
    return this.playerRadius
  }
}
