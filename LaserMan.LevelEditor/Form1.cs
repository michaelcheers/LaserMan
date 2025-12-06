using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Data;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;

namespace LaserMan.LevelEditor
{
    public partial class Form1 : Form
    {
        public Form1()
        {
            InitializeComponent();
        }

        private void button1_Click(object sender, EventArgs e)
        {
            openFileDialog1.ShowDialog();

        }

        private void button2_Click(object sender, EventArgs e)
        {
            saveFileDialog1.ShowDialog();
            var file = File();
            var stream = saveFileDialog1.OpenFile();
            stream.Write(file, 0, file.Length);
            stream.Close();
        }

        public static Dictionary<char, Block> characterBlock = new Dictionary<char, Block>
        {
            {'l', Block.LaserLeft },
            {'r', Block.LaserRight },
            {'u', Block.LaserUp },
            {'d', Block.LaserDown},
            {'w', Block.Wall },
            {'c', Block.Crate },
            {' ', Block.Floor }
        };

        public void OpenFile ()
        {
            var blockCharacter = characterBlock.ToDictionary(kp => kp.Value, kp => kp.Key);
            var reader = new BinaryReader(openFileDialog1.OpenFile());
            uint width = reader.ReadUInt32();
            uint height = reader.ReadUInt32();
        }

        public byte[] File ()
        {
            uint width  = (uint)textBox1.Lines.Max(v => v.Length);
            uint height = (uint)textBox1.Lines.Length;
            byte[] result = new byte[(width * height) + 16];
            Array.Copy(BitConverter.GetBytes(width), result, sizeof(uint));
            Array.Copy(BitConverter.GetBytes(height), 0, result, 4, sizeof(uint));
            Array.Copy(BitConverter.GetBytes(0), 0, result, 8, sizeof(uint));
            Array.Copy(BitConverter.GetBytes(0), 0, result, 12, sizeof(uint));
            for (int n = 0; n < textBox1.Lines.Length; n++)
            {
                var line = textBox1.Lines[n];
                for (int idx = 0; idx < line.Length; idx++)
                {
                    var @char = line[idx];
                    result[(n * width) + 16 + idx] = (byte)characterBlock[@char];
                }
            }
            return result;
        }

        public string openPath = "**";

        private void button3_Click(object sender, EventArgs e)
        {
            if (openPath == "**")
            {
                button2_Click(sender, e);
                return;
            }
            System.IO.File.WriteAllBytes(openPath, File());
        }   
    }
}
