// ============================================================
// 输入管理器 - 处理键盘和鼠标输入
// ============================================================

import type { InputState, Position } from '@/types/game.types'
import { KEY_BINDINGS, GAME_CONFIG } from '@/config/game.config'

export class InputManager {
  private inputState: InputState = {
    up: false,
    down: false,
    left: false,
    right: false,
    skill1: false,
    skill2: false,
    skill3: false,
    pause: false,
    mousePosition: null,
    isMouseControl: false,
  }

  private keyDownHandler: (e: KeyboardEvent) => void
  private keyUpHandler: (e: KeyboardEvent) => void
  private mouseMoveHandler: (e: MouseEvent) => void
  private mouseDownHandler: (e: MouseEvent) => void
  private touchMoveHandler: (e: TouchEvent) => void
  private touchStartHandler: (e: TouchEvent) => void

  private canvas: HTMLCanvasElement | null = null
  private canvasRect: DOMRect | null = null

  private pauseCallback: (() => void) | null = null
  private skillCallbacks: Map<number, () => void> = new Map()

  constructor() {
    this.keyDownHandler = this.handleKeyDown.bind(this)
    this.keyUpHandler = this.handleKeyUp.bind(this)
    this.mouseMoveHandler = this.handleMouseMove.bind(this)
    this.mouseDownHandler = this.handleMouseDown.bind(this)
    this.touchMoveHandler = this.handleTouchMove.bind(this)
    this.touchStartHandler = this.handleTouchStart.bind(this)
  }

  init(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.updateCanvasRect()

    window.addEventListener('keydown', this.keyDownHandler)
    window.addEventListener('keyup', this.keyUpHandler)
    canvas.addEventListener('mousemove', this.mouseMoveHandler)
    canvas.addEventListener('mousedown', this.mouseDownHandler)
    canvas.addEventListener('touchmove', this.touchMoveHandler, { passive: false })
    canvas.addEventListener('touchstart', this.touchStartHandler, { passive: false })

    // 监听窗口大小变化
    window.addEventListener('resize', () => this.updateCanvasRect())
  }

  destroy() {
    window.removeEventListener('keydown', this.keyDownHandler)
    window.removeEventListener('keyup', this.keyUpHandler)

    if (this.canvas) {
      this.canvas.removeEventListener('mousemove', this.mouseMoveHandler)
      this.canvas.removeEventListener('mousedown', this.mouseDownHandler)
      this.canvas.removeEventListener('touchmove', this.touchMoveHandler)
      this.canvas.removeEventListener('touchstart', this.touchStartHandler)
    }
  }

  private updateCanvasRect() {
    if (this.canvas) {
      this.canvasRect = this.canvas.getBoundingClientRect()
    }
  }

  private handleKeyDown(e: KeyboardEvent) {
    const key = e.code

    // 检查方向键
    if (KEY_BINDINGS.up.includes(key)) {
      this.inputState.up = true
      this.inputState.isMouseControl = false
    }
    if (KEY_BINDINGS.down.includes(key)) {
      this.inputState.down = true
      this.inputState.isMouseControl = false
    }
    if (KEY_BINDINGS.left.includes(key)) {
      this.inputState.left = true
      this.inputState.isMouseControl = false
    }
    if (KEY_BINDINGS.right.includes(key)) {
      this.inputState.right = true
      this.inputState.isMouseControl = false
    }

    // 检查技能键
    if (KEY_BINDINGS.skill1.includes(key)) {
      this.inputState.skill1 = true
      const callback = this.skillCallbacks.get(1)
      if (callback) callback()
    }
    if (KEY_BINDINGS.skill2.includes(key)) {
      this.inputState.skill2 = true
      const callback = this.skillCallbacks.get(2)
      if (callback) callback()
    }
    if (KEY_BINDINGS.skill3.includes(key)) {
      this.inputState.skill3 = true
      const callback = this.skillCallbacks.get(3)
      if (callback) callback()
    }

    // 检查暂停键
    if (KEY_BINDINGS.pause.includes(key)) {
      this.inputState.pause = true
      if (this.pauseCallback) {
        this.pauseCallback()
      }
    }

    // 阻止默认行为
    if (
      KEY_BINDINGS.up.includes(key) ||
      KEY_BINDINGS.down.includes(key) ||
      KEY_BINDINGS.left.includes(key) ||
      KEY_BINDINGS.right.includes(key)
    ) {
      e.preventDefault()
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    const key = e.code

    if (KEY_BINDINGS.up.includes(key)) this.inputState.up = false
    if (KEY_BINDINGS.down.includes(key)) this.inputState.down = false
    if (KEY_BINDINGS.left.includes(key)) this.inputState.left = false
    if (KEY_BINDINGS.right.includes(key)) this.inputState.right = false
    if (KEY_BINDINGS.skill1.includes(key)) this.inputState.skill1 = false
    if (KEY_BINDINGS.skill2.includes(key)) this.inputState.skill2 = false
    if (KEY_BINDINGS.skill3.includes(key)) this.inputState.skill3 = false
    if (KEY_BINDINGS.pause.includes(key)) this.inputState.pause = false
  }

  private handleMouseMove(e: MouseEvent) {
    if (!this.canvasRect) return

    const x = e.clientX - this.canvasRect.left
    const y = e.clientY - this.canvasRect.top

    // 根据实际画布大小进行缩放
    const scaleX = GAME_CONFIG.canvasWidth / this.canvasRect.width
    const scaleY = GAME_CONFIG.canvasHeight / this.canvasRect.height

    this.inputState.mousePosition = {
      x: x * scaleX,
      y: y * scaleY,
    }
  }

  private handleMouseDown(e: MouseEvent) {
    this.inputState.isMouseControl = true
    this.handleMouseMove(e)
  }

  private handleTouchMove(e: TouchEvent) {
    e.preventDefault()
    if (!this.canvasRect || e.touches.length === 0) return

    const touch = e.touches[0]
    if (!touch) return
    const x = touch.clientX - this.canvasRect.left
    const y = touch.clientY - this.canvasRect.top

    const scaleX = GAME_CONFIG.canvasWidth / this.canvasRect.width
    const scaleY = GAME_CONFIG.canvasHeight / this.canvasRect.height

    this.inputState.mousePosition = {
      x: x * scaleX,
      y: y * scaleY,
    }
    this.inputState.isMouseControl = true
  }

  private handleTouchStart(e: TouchEvent) {
    e.preventDefault()
    this.inputState.isMouseControl = true
    this.handleTouchMove(e)
  }

  getInputState(): InputState {
    return { ...this.inputState }
  }

  getMovementVector(): Position {
    const vec = { x: 0, y: 0 }

    if (this.inputState.up) vec.y -= 1
    if (this.inputState.down) vec.y += 1
    if (this.inputState.left) vec.x -= 1
    if (this.inputState.right) vec.x += 1

    // 归一化对角线移动
    if (vec.x !== 0 && vec.y !== 0) {
      const length = Math.sqrt(vec.x * vec.x + vec.y * vec.y)
      vec.x /= length
      vec.y /= length
    }

    return vec
  }

  getMousePosition(): Position | null {
    return this.inputState.mousePosition
  }

  isMouseControlActive(): boolean {
    return this.inputState.isMouseControl
  }

  setPauseCallback(callback: () => void) {
    this.pauseCallback = callback
  }

  setSkillCallback(slot: number, callback: () => void) {
    this.skillCallbacks.set(slot, callback)
  }

  resetState() {
    this.inputState = {
      up: false,
      down: false,
      left: false,
      right: false,
      skill1: false,
      skill2: false,
      skill3: false,
      pause: false,
      mousePosition: this.inputState.mousePosition,
      isMouseControl: this.inputState.isMouseControl,
    }
  }
}
