using Bridge;
using Bridge.Html5;
using System;
using System.Collections.Generic;

namespace LaserMan
{
    public static class App
    {
        public static Player me;
        public static HTMLCanvasElement canvas = new HTMLCanvasElement();
        public static Block[,] oldMaze;
        public static Block[,] maze; /*= new Block[,]*/
        //{
        //    {Block.Wall, Block.Wall, Block.Wall, Block.Wall, Block.Wall },
        //    {Block.Wall, Block.Floor, Block.Floor, Block.LaserRight, Block.Wall },
        //    {Block.Wall, Block.Floor, Block.Wall, Block.Floor, Block.Wall},
        //    {Block.Wall, Block.Floor, Block.Crate, Block.Floor, Block.Wall },
        //    {Block.Wall, Block.Floor, Block.Floor, Block.Floor, Block.Wall },
        //    {Block.Wall, Block.Wall, Block.Wall, Block.Wall, Block.Wall }
        //};
        public static Dictionary<Block, string> blockImage = new Dictionary<Block, string>
        {
            {Block.Floor, "floor.png" },
            {Block.Wall, "wall.png" },
            {Block.Crate, "crate.png" },
            {Block.LaserLeft, "lasergun_l.png" },
            {Block.LaserRight, "lasergun_r.png" },
            {Block.LaserDown, "lasergun_d.png" },
            {Block.LaserUp, "lasergun_l.png" },
            {Block.Ice, "ice.png" },
            {Block.Exit, "exit.png"},
            {Block.SilverBotLeftUp, "mirrorbot_r.png" },
            {Block.SilverBotLeftDown, string.Empty },
            {Block.SilverBotRightUp, string.Empty },
            {Block.SilverBotRightDown, string.Empty },
            {Block.Pit, "pit.png" }
        };
        public static Direction[,] lasers;

        public static Direction Reverse (this Direction value)
        {
            return (Direction)(-(int)value);
        }
        
        public static Direction InverseFor (this Direction value, Direction a, Direction b)
        {
            value = value.Reverse();
            if (value == a)
                return b;
            else if (value == b)
                return a;
            else
                return value;
        }

        public static Direction Combine (this Direction a, Direction b)
        {
            if (a == b)
                return a;
            else if (a.Reverse() == b)
                return Direction.None;
            else
                switch (a)
                {
                    case Direction.Up:
                        return b == Direction.Left ? Direction.UpLeft : Direction.UpRight;
                    case Direction.Down:
                        return b == Direction.Left ? Direction.DownLeft : Direction.DownRight;
                    default:
                        return b.Combine(a);
                }
        }

        public static void ReloadState ()
        {
            lasers = new Direction[maze.GetLength(0), maze.GetLength(1)];
            for (int x = 0; x < maze.GetLength(0); x++)
            {
                for (int y = 0; y < maze.GetLength(1); y++)
                {
                    var block = maze[x, y];
                    Direction direction = Direction.None;
                    Weakness weakness = Weakness.Normal;
                    switch (block)
                    {
                        case Block.WeakLaserLeft:
                            weakness = Weakness.Weak;
                            direction = Direction.Left;
                            break;
                        case Block.StrongLaserLeft:
                            weakness = Weakness.Strong;
                            direction = Direction.Left;
                            break;
                        case Block.LaserLeft:
                            direction = Direction.Left;
                            break;
                        case Block.WeakLaserRight:
                            weakness = Weakness.Weak;
                            direction = Direction.Right;
                            break;
                        case Block.StrongLaserRight:
                            weakness = Weakness.Strong;
                            direction = Direction.Right;
                            break;
                        case Block.LaserRight:
                            direction = Direction.Right;
                            break;
                        case Block.WeakLaserUp:
                            weakness = Weakness.Weak;
                            direction = Direction.Up;
                            break;
                        case Block.StrongLaserUp:
                            weakness = Weakness.Strong;
                            direction = Direction.Up;
                            break;
                        case Block.LaserUp:
                            direction = Direction.Up;
                            break;
                        case Block.WeakLaserDown:
                            weakness = Weakness.Weak;
                            direction = Direction.Down;
                            break;
                        case Block.StrongLaserDown:
                            weakness = Weakness.Strong;
                            direction = Direction.Down;
                            break;
                        case Block.LaserDown:
                            direction = Direction.Down;
                            break;
                        default:
                            continue;
                    }
                    int oX = x;
                    int oY = y;
                    while (Move(ref oX, ref oY, lasers.GetLength(0), lasers.GetLength(1), direction))
                        if ((maze[oX, oY] == Block.Wall || maze[oX, oY] == Block.Crate) && weakness >= Weakness.Normal)
                            break;
                        else
                        {
                            if (maze[oX, oY] == Block.Ice)
                                maze[oX, oY] = Block.Floor;
                            Direction oldDirection = direction;
                            switch (maze[oX, oY])
                            {
                                case Block.SilverBotLeftUp:
                                    direction = InverseFor(direction, Direction.Left, Direction.Up);
                                    break;
                                case Block.SilverBotRightUp:
                                    direction = InverseFor(direction, Direction.Right, Direction.Up);
                                    break;
                                case Block.SilverBotLeftDown:
                                    direction = InverseFor(direction, Direction.Left, Direction.Down);
                                    break;
                                case Block.SilverBotRightDown:
                                    direction = InverseFor(direction, Direction.Right, Direction.Down);
                                    break;
                            }
                            if (direction != oldDirection)
                                lasers[oX, oY] = Combine(direction, oldDirection.Reverse());
                            else
                                lasers[oX, oY] = direction;
                        }
                }
            }
        }

        public static bool Move (ref int x, ref int y, int width, int height, Direction direction)
        {
            switch (direction)
            {
                case Direction.Up:
                    return --y >= 0;
                case Direction.Left:
                    return --x >= 0;
                case Direction.Right:
                    return ++x < width;
                case Direction.Down:
                    return ++y < height;
            }
            return true;
        }

        public static HTMLInputElement file;
        public static uint startX;
        public static uint startY;

        public static void Main ()
        {
            Document.Body.Style.BackgroundColor = HTMLColor.Red;
            Document.Body.AppendChild(new HTMLButtonElement
            {
                InnerHTML = "Play Game",
                OnClick = ev => PlayGame()
            });
            Document.Body.AppendChild(new HTMLButtonElement
            {
                InnerHTML = "Load File",
                OnClick = ev =>
                {
                    Document.Body.InnerHTML = "";
                    Document.Body.AppendChild(file = new HTMLInputElement
                    {
                        Type = InputType.File
                    });
                    Document.Body.AppendChild(new HTMLButtonElement
                    {
                        InnerHTML = "Submit",
                        OnClick = e => LoadLevel()
                    });
                }
            });
        }

        private static void PlayGame()
        {
            throw new NotImplementedException();
        }

        public static void LoadLevel ()
        {
            var reader = Script.Write<object>("new FileReader()");
            Action<Event> onload = e =>
            {
                ArrayBuffer buffer = reader.ToDynamic().result;
                Uint8Array array = new Uint8Array(buffer);
                uint width = new Uint32Array(array.Slice(0, 4).Buffer)[0];
                uint height = new Uint32Array(array.Slice(4, 8).Buffer)[0];
                startX = new Uint32Array(array.Slice(8, 12).Buffer)[0];
                startY = new Uint32Array(array.Slice(12, 16).Buffer)[0];
                oldMaze = new Block[width, height];
                for (int n = 0; n < array.Length - 16; n++)
                {
                    oldMaze[n % (int)width, n / (int)width] = (Block)array[n + 16];
                }
                maze = new Block[width, height];
                Array.Copy(oldMaze, maze, maze.Length);
                me = new Player(maze);
                me.position.X = (int)startX;
                me.position.Y = (int)startY;
                Run();
            };
            Script.Write("reader.onload = onload");
            Script.Write("reader.readAsArrayBuffer(LaserMan.App.file.files[0]);");
        }

        public static void Die ()
        {
            Array.Copy(oldMaze, maze, oldMaze.Length);
            me.position = new Vector2((int)startX, (int)startY);
            ReloadState();
        }

        public static void Run()
        {
            Document.Body.InnerHTML = "";
            ReloadState();
            canvas.Width = 1266;
            canvas.Height = 668;
            Document.Body.AppendChild(canvas);
            Window.RequestAnimationFrame(UpdateAndDraw);
        }

        public static bool CanPlayerMoveInto (this Block block)
        {
            switch (block)
            {
                case Block.Wall:
                case Block.Ice:
                case Block.LaserDown:
                case Block.LaserLeft:
                case Block.LaserRight:
                case Block.LaserUp:
                case Block.StrongLaserDown:
                case Block.StrongLaserLeft:
                case Block.StrongLaserRight:
                case Block.StrongLaserUp:
                case Block.WeakLaserDown:
                case Block.WeakLaserLeft:
                case Block.WeakLaserRight:
                case Block.WeakLaserUp:
                    return false;
            }
            return true;
        }

        public static void UpdateAndDraw ()
        {
            var context = canvas.GetContext(CanvasTypes.CanvasContext2DType.CanvasRenderingContext2D);
            context.FillStyle = HTMLColor.CadetBlue;
            context.FillRect(0, 0, canvas.Width, canvas.Height);
            for (int x = 0; x < maze.GetLength(0); x++)
            {
                for (int y = 0; y < maze.GetLength(1); y++)
                {
                    Block block = maze[x, y];
                    if (blockImage[block] == string.Empty)
                        continue;
                    context.DrawImage(new HTMLImageElement { Src = "Content/" + blockImage[block] }, (((x - me.position.X) * 32) + canvas.Width / 2) + me.downPos.X , (((y - me.position.Y) * 32) + canvas.Height / 2) + me.downPos.Y);
                }
            }
            for (int x = 0; x < lasers.GetLength(0); x++)
            {
                for (int y = 0; y < lasers.GetLength(1); y++)
                {
                    Direction direction = lasers[x, y];
                    if (direction != Direction.None)
                        if (me.position == new Vector2(x, y))
                            Die();
                        else
                            context.DrawImage(new HTMLImageElement { Src = "Content/laser-" + direction.ToString().ToLower() + ".png"}, (((x - me.position.X) * 32) + canvas.Width / 2) + me.downPos.X, (((y - me.position.Y) * 32) + canvas.Height / 2) + me.downPos.Y);
                }
            }
            me.Draw(context);
            if (me.downPos.X < 0)
                me.downPos.X = (int)Math.Ceiling(me.downPos.X * (1 / 0.98));
            else if (me.downPos.X > 0)
                me.downPos.X = (int)Math.Floor(me.downPos.X * 0.98);
            if (me.downPos.Y < 0)
                me.downPos.Y = (int)Math.Ceiling(me.downPos.Y * (1 / 0.98));
            else if (me.downPos.Y > 0)
                me.downPos.Y = (int)Math.Floor(me.downPos.Y * 0.98);
            Window.RequestAnimationFrame(UpdateAndDraw);
        }

        public static bool IsSilverBot(Block value)
        {
            return value >= Block.SilverBotLeftUp && value <= Block.SilverBotRightDown;
        }
    }

    

    public enum Direction
    {
        None = 0,
        Up = 1,
        Left = 2,
        Right = -2,
        Down = -1,
        UpLeft = 3,
        DownRight = -3,
        UpRight = 4,
        DownLeft = -4
    }

    public enum Weakness
    {
        Weak,
        Normal,
        Strong
    }
}