using Bridge.Html5;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LaserMan
{
    public class Player
    {
        public Vector2 position = new Vector2();
        public Vector2 downPos = new Vector2();
        public Direction direction = Direction.Right;
        public Block[,] maze;

        public void Draw(CanvasRenderingContext2D context)
        {
            context.DrawImage(new HTMLImageElement { Src = "Content/dozerbot_" + char.ToLower(direction.ToString()[0]) + ".png" }, context.Canvas.Width / 2, context.Canvas.Height / 2);
        }

        public void Move (Direction direction)
        {
            int x = position.X;
            int y = position.Y;
            if (App.Move(ref x, ref y, maze.GetLength(0), maze.GetLength(1), direction))
                if (App.CanPlayerMoveInto(maze[x, y]))
                {
                    Block block = maze[x, y];
                    if (block == Block.Crate)
                    {
                        App.Move(ref x, ref y, maze.GetLength(0), maze.GetLength(1), direction);
                        if (App.CanPlayerMoveInto(maze[x, y]) && maze[x, y] != Block.Pit && maze[x, y] != Block.Crate)
                        {
                            maze[x, y] = Block.Crate;
                            App.Move(ref x, ref y, maze.GetLength(0), maze.GetLength(1), direction.Reverse());
                            maze[x, y] = Block.Floor;
                            App.ReloadState();
                        }
                        else
                            return;
                    }
                    else if (App.IsSilverBot(block))
                    {
                        int leftUpX = x;
                        int leftUpY = y;
                        switch (block)
                        {
                            case Block.SilverBotRightUp:
                                leftUpX -= 1;
                                break;
                            case Block.SilverBotLeftDown:
                                leftUpY -= 1;
                                break;
                            case Block.SilverBotRightDown:
                                leftUpX -= 1;
                                leftUpY -= 1;
                                break;
                        }
                        int oldX = leftUpX;
                        int oldY = leftUpY;
                        if (!App.Move(ref leftUpX, ref leftUpY, maze.GetLength(0), maze.GetLength(1), direction)) return;
                        Block[] moveInto = new Block[] { maze[leftUpX, leftUpY], maze[leftUpX + 1, leftUpY], maze[leftUpX, leftUpY + 1], maze[leftUpX + 1, leftUpY + 1] };
                        foreach (var blockItem in moveInto)
                            if (!App.CanPlayerMoveInto(blockItem) || blockItem == Block.Crate || blockItem == Block.Pit) return;
                        maze[oldX, oldY] = Block.Floor;
                        maze[oldX + 1, oldY] = Block.Floor;
                        maze[oldX, oldY + 1] = Block.Floor;
                        maze[oldX + 1, oldY + 1] = Block.Floor;
                        maze[leftUpX, leftUpY] = Block.SilverBotLeftUp;
                        maze[leftUpX + 1, leftUpY] = Block.SilverBotRightUp;
                        maze[leftUpX, leftUpY + 1] = Block.SilverBotLeftDown;
                        maze[leftUpX + 1, leftUpY + 1] = Block.SilverBotRightDown;
                        App.ReloadState();
                    }
                    else if (block == Block.Pit)
                    {
                        App.Die();
                        return;
                    }
                    position = new Vector2(x, y);
                    int downX = 0;
                    int downY = 0;
                    for (int n = 0; n < 31; n++)
                        App.Move(ref downX, ref downY, 32, 32, direction);
                    downPos = new Vector2(downX, downY);
                    this.direction = direction;
                }
        }

        public Player () : this (null) { }

        public Player (Block[,] maze)
        {
            Document.Body.OnKeyDown = ev =>
            {
                switch (ev.KeyCode)
                {
                    case KeyboardEvent.DOM_VK_UP:
                        Move(Direction.Up);
                        return;
                    case KeyboardEvent.DOM_VK_DOWN:
                        Move(Direction.Down);
                        return;
                    case KeyboardEvent.DOM_VK_RIGHT:
                        Move(Direction.Right);
                        return;
                    case KeyboardEvent.DOM_VK_LEFT:
                        Move(Direction.Left);
                        return;
                }
            };
            this.maze = maze;
        }
    }
}
