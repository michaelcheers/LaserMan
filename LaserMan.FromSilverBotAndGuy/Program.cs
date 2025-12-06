using SilverBotAndGuy;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace LaserMan.FromSilverBotAndGuy
{
    class Program
    {
        public static Dictionary<SilverBotAndGuy.Block, Block> convert = new Dictionary<SilverBotAndGuy.Block, Block>
        {
            {SilverBotAndGuy.Block.Crate, Block.Crate },
            {SilverBotAndGuy.Block.Floor, Block.Floor },
            {SilverBotAndGuy.Block.LaserGunLeft, Block.LaserLeft },
            {SilverBotAndGuy.Block.LaserGunRight, Block.LaserRight },
            {SilverBotAndGuy.Block.LaserGunDown, Block.LaserDown },
            {SilverBotAndGuy.Block.LaserGunUp, Block.LaserUp },
            {SilverBotAndGuy.Block.Wall, Block.Pit },
            {SilverBotAndGuy.Block.Ice, Block.Ice },
            {SilverBotAndGuy.Block.Exit, Block.Exit },
            {SilverBotAndGuy.Block.LaserProofWall, Block.Wall }
        };

        static void Main(string[] args)
        {
            Console.WriteLine("Choose a file...");
            byte[][][] solutions;
            System.Version version;
            uint startX;
            uint startY;
            bool silverBot;
            uint silverBotX;
            uint silverBotY;
            SilverBotAndGuy.Block[,] blocks = FileLoader.ReadFile(File.OpenRead(Console.ReadLine().Replace("\"", "")), out solutions, out version, out startX, out startY, out silverBot, out silverBotX, out silverBotY);
            Console.WriteLine("Choose an output file...");
            var fileStream = File.OpenWrite(Console.ReadLine());
            BinaryWriter writer = new BinaryWriter(fileStream);
            writer.Write((uint)blocks.GetLength(0));
            writer.Write((uint)blocks.GetLength(1));
            writer.Write(startX);
            writer.Write(startY);
            for (int y = 0; y < blocks.GetLength(1); y++)
                for (int x = 0; x < blocks.GetLength(0); x++)
                {
                    if (silverBot && (silverBotX == x || silverBotX + 1 == x) && (silverBotY == y || silverBotY + 1 == y))
                    {
                        long x1 = x - silverBotX;
                        long y1 = y - silverBotY;
                        long both = x1 | (y1 << 1);
                        switch (both)
                        {
                            case 0:
                                writer.Write((byte)Block.SilverBotLeftUp);
                                break;
                            case 1:
                                writer.Write((byte)Block.SilverBotRightUp);
                                break;
                            case 2:
                                writer.Write((byte)Block.SilverBotLeftDown);
                                break;
                            case 3:
                                writer.Write((byte)Block.SilverBotRightDown);
                                break;
                        }
                        continue;
                    }
                    writer.Write((byte)convert[blocks[x, y]]);
                }
        }
    }
}
