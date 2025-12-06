namespace LaserMan
{
    public struct Vector2
    {
        public int X;
        public int Y;

        public Vector2 (int X, int Y)
        {
            this.X = X;
            this.Y = Y;
        }

        public static bool operator == (Vector2 a, Vector2 b)
        {
            return a.X == b.X && a.Y == b.Y;
        }

        public static bool operator !=(Vector2 a, Vector2 b)
        {
            return a.X != b.X || a.Y != b.Y;
        }
    }
}