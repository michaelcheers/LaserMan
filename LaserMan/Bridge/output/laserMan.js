(function (globals) {
    "use strict";

    Bridge.define('LaserMan.App', {
        statics: {
            me: null,
            canvas: null,
            oldMaze: null,
            maze: null,
            blockImage: null,
            lasers: null,
            file: null,
            startX: 0,
            startY: 0,
            config: {
                init: function () {
                    this.canvas = document.createElement('canvas');
                    this.blockImage = Bridge.merge(new System.Collections.Generic.Dictionary$2(LaserMan.Block,String)(), [
        [LaserMan.Block.Floor, "floor.png"],
        [LaserMan.Block.Wall, "wall.png"],
        [LaserMan.Block.Crate, "crate.png"],
        [LaserMan.Block.LaserLeft, "lasergun_l.png"],
        [LaserMan.Block.LaserRight, "lasergun_r.png"],
        [LaserMan.Block.LaserDown, "lasergun_d.png"],
        [LaserMan.Block.LaserUp, "lasergun_l.png"],
        [LaserMan.Block.Ice, "ice.png"],
        [LaserMan.Block.Exit, "exit.png"],
        [LaserMan.Block.SilverBotLeftUp, "mirrorbot_r.png"],
        [LaserMan.Block.SilverBotLeftDown, ""],
        [LaserMan.Block.SilverBotRightUp, ""],
        [LaserMan.Block.SilverBotRightDown, ""],
        [LaserMan.Block.Pit, "pit.png"]
    ] );
                    Bridge.ready(this.main);
                }
            },
            reverse: function (value) {
                return (((-Bridge.cast(value, System.Int32)) | 0));
            },
            inverseFor: function (value, a, b) {
                value = LaserMan.App.reverse(value);
                if (value === a) {
                    return b;
                }
                else  {
                    if (value === b) {
                        return a;
                    }
                    else  {
                        return value;
                    }
                }
            },
            combine: function (a, b) {
                if (a === b) {
                    return a;
                }
                else  {
                    if (LaserMan.App.reverse(a) === b) {
                        return LaserMan.Direction.None;
                    }
                    else  {
                        switch (a) {
                            case LaserMan.Direction.Up: 
                                return b === LaserMan.Direction.Left ? LaserMan.Direction.UpLeft : LaserMan.Direction.UpRight;
                            case LaserMan.Direction.Down: 
                                return b === LaserMan.Direction.Left ? LaserMan.Direction.DownLeft : LaserMan.Direction.DownRight;
                            default: 
                                return LaserMan.App.combine(b, a);
                        }
                    }
                }
            },
            reloadState: function () {
                LaserMan.App.lasers = System.Array.create(0, null, System.Array.getLength(LaserMan.App.maze, 0), System.Array.getLength(LaserMan.App.maze, 1));
                for (var x = 0; x < System.Array.getLength(LaserMan.App.maze, 0); x = (x + 1) | 0) {
                    for (var y = 0; y < System.Array.getLength(LaserMan.App.maze, 1); y = (y + 1) | 0) {
                        var block = LaserMan.App.maze.get([x, y]);
                        var direction = LaserMan.Direction.None;
                        var weakness = LaserMan.Weakness.Normal;
                        switch (block) {
                            case LaserMan.Block.WeakLaserLeft: 
                                weakness = LaserMan.Weakness.Weak;
                                direction = LaserMan.Direction.Left;
                                break;
                            case LaserMan.Block.StrongLaserLeft: 
                                weakness = LaserMan.Weakness.Strong;
                                direction = LaserMan.Direction.Left;
                                break;
                            case LaserMan.Block.LaserLeft: 
                                direction = LaserMan.Direction.Left;
                                break;
                            case LaserMan.Block.WeakLaserRight: 
                                weakness = LaserMan.Weakness.Weak;
                                direction = LaserMan.Direction.Right;
                                break;
                            case LaserMan.Block.StrongLaserRight: 
                                weakness = LaserMan.Weakness.Strong;
                                direction = LaserMan.Direction.Right;
                                break;
                            case LaserMan.Block.LaserRight: 
                                direction = LaserMan.Direction.Right;
                                break;
                            case LaserMan.Block.WeakLaserUp: 
                                weakness = LaserMan.Weakness.Weak;
                                direction = LaserMan.Direction.Up;
                                break;
                            case LaserMan.Block.StrongLaserUp: 
                                weakness = LaserMan.Weakness.Strong;
                                direction = LaserMan.Direction.Up;
                                break;
                            case LaserMan.Block.LaserUp: 
                                direction = LaserMan.Direction.Up;
                                break;
                            case LaserMan.Block.WeakLaserDown: 
                                weakness = LaserMan.Weakness.Weak;
                                direction = LaserMan.Direction.Down;
                                break;
                            case LaserMan.Block.StrongLaserDown: 
                                weakness = LaserMan.Weakness.Strong;
                                direction = LaserMan.Direction.Down;
                                break;
                            case LaserMan.Block.LaserDown: 
                                direction = LaserMan.Direction.Down;
                                break;
                            default: 
                                continue;
                        }
                        var oX = { v : x };
                        var oY = { v : y };
                        while (LaserMan.App.move(oX, oY, System.Array.getLength(LaserMan.App.lasers, 0), System.Array.getLength(LaserMan.App.lasers, 1), direction)) {
                            if ((LaserMan.App.maze.get([oX.v, oY.v]) === LaserMan.Block.Wall || LaserMan.App.maze.get([oX.v, oY.v]) === LaserMan.Block.Crate) && weakness >= LaserMan.Weakness.Normal) {
                                break;
                            }
                            else  {
                                if (LaserMan.App.maze.get([oX.v, oY.v]) === LaserMan.Block.Ice) {
                                    LaserMan.App.maze.set([oX.v, oY.v], LaserMan.Block.Floor);
                                }
                                var oldDirection = direction;
                                switch (LaserMan.App.maze.get([oX.v, oY.v])) {
                                    case LaserMan.Block.SilverBotLeftUp: 
                                        direction = LaserMan.App.inverseFor(direction, LaserMan.Direction.Left, LaserMan.Direction.Up);
                                        break;
                                    case LaserMan.Block.SilverBotRightUp: 
                                        direction = LaserMan.App.inverseFor(direction, LaserMan.Direction.Right, LaserMan.Direction.Up);
                                        break;
                                    case LaserMan.Block.SilverBotLeftDown: 
                                        direction = LaserMan.App.inverseFor(direction, LaserMan.Direction.Left, LaserMan.Direction.Down);
                                        break;
                                    case LaserMan.Block.SilverBotRightDown: 
                                        direction = LaserMan.App.inverseFor(direction, LaserMan.Direction.Right, LaserMan.Direction.Down);
                                        break;
                                }
                                if (direction !== oldDirection) {
                                    LaserMan.App.lasers.set([oX.v, oY.v], LaserMan.App.combine(direction, LaserMan.App.reverse(oldDirection)));
                                }
                                else  {
                                    LaserMan.App.lasers.set([oX.v, oY.v], direction);
                                }
                            }
                        }
                    }
                }
            },
            move: function (x, y, width, height, direction) {
                switch (direction) {
                    case LaserMan.Direction.Up: 
                        return ((y.v = (y.v - 1) | 0)) >= 0;
                    case LaserMan.Direction.Left: 
                        return ((x.v = (x.v - 1) | 0)) >= 0;
                    case LaserMan.Direction.Right: 
                        return ((x.v = (x.v + 1) | 0)) < width;
                    case LaserMan.Direction.Down: 
                        return ((y.v = (y.v + 1) | 0)) < height;
                }
                return true;
            },
            main: function () {
                document.body.style.backgroundColor = "red";
                document.body.appendChild(Bridge.merge(document.createElement('button'), {
                    innerHTML: "Play Game",
                    onclick: $_.LaserMan.App.f1
                } ));
                document.body.appendChild(Bridge.merge(document.createElement('button'), {
                    innerHTML: "Load File",
                    onclick: $_.LaserMan.App.f3
                } ));
            },
            playGame: function () {
                throw new System.NotImplementedException();
            },
            loadLevel: function () {
                var reader = new FileReader();
                var onload = function (e) {
                    var buffer = reader.result;
                    var array = new Uint8Array(buffer);
                    var width = new Uint32Array(array.slice(0, 4).buffer)[0];
                    var height = new Uint32Array(array.slice(4, 8).buffer)[0];
                    LaserMan.App.startX = new Uint32Array(array.slice(8, 12).buffer)[0];
                    LaserMan.App.startY = new Uint32Array(array.slice(12, 16).buffer)[0];
                    LaserMan.App.oldMaze = System.Array.create(0, null, width, height);
                    for (var n = 0; n < ((array.length - 16) | 0); n = (n + 1) | 0) {
                        LaserMan.App.oldMaze.set([n % (width | 0), ((Bridge.Int.div(n, (width | 0))) | 0)], array[((n + 16) | 0)]);
                    }
                    LaserMan.App.maze = System.Array.create(0, null, width, height);
                    System.Array.copy(LaserMan.App.oldMaze, 0, LaserMan.App.maze, 0, LaserMan.App.maze.length);
                    LaserMan.App.me = new LaserMan.Player("constructor$1", LaserMan.App.maze);
                    LaserMan.App.me.position.x = (LaserMan.App.startX) | 0;
                    LaserMan.App.me.position.y = (LaserMan.App.startY) | 0;
                    LaserMan.App.run();
                };
                reader.onload = onload;
                reader.readAsArrayBuffer(LaserMan.App.file.files[0]);
            },
            die: function () {
                System.Array.copy(LaserMan.App.oldMaze, 0, LaserMan.App.maze, 0, LaserMan.App.oldMaze.length);
                LaserMan.App.me.position = new LaserMan.Vector2("constructor$1", ((LaserMan.App.startX) | 0), ((LaserMan.App.startY) | 0));
                LaserMan.App.reloadState();
            },
            run: function () {
                document.body.innerHTML = "";
                LaserMan.App.reloadState();
                LaserMan.App.canvas.width = 1266;
                LaserMan.App.canvas.height = 668;
                document.body.appendChild(LaserMan.App.canvas);
                window.requestAnimationFrame(LaserMan.App.updateAndDraw);
            },
            canPlayerMoveInto: function (block) {
                switch (block) {
                    case LaserMan.Block.Wall: 
                    case LaserMan.Block.Ice: 
                    case LaserMan.Block.LaserDown: 
                    case LaserMan.Block.LaserLeft: 
                    case LaserMan.Block.LaserRight: 
                    case LaserMan.Block.LaserUp: 
                    case LaserMan.Block.StrongLaserDown: 
                    case LaserMan.Block.StrongLaserLeft: 
                    case LaserMan.Block.StrongLaserRight: 
                    case LaserMan.Block.StrongLaserUp: 
                    case LaserMan.Block.WeakLaserDown: 
                    case LaserMan.Block.WeakLaserLeft: 
                    case LaserMan.Block.WeakLaserRight: 
                    case LaserMan.Block.WeakLaserUp: 
                        return false;
                }
                return true;
            },
            updateAndDraw: function () {
                var context = LaserMan.App.canvas.getContext("2d");
                context.fillStyle = "cadetblue";
                context.fillRect(0, 0, LaserMan.App.canvas.width, LaserMan.App.canvas.height);
                for (var x = 0; x < System.Array.getLength(LaserMan.App.maze, 0); x = (x + 1) | 0) {
                    for (var y = 0; y < System.Array.getLength(LaserMan.App.maze, 1); y = (y + 1) | 0) {
                        var block = LaserMan.App.maze.get([x, y]);
                        if (Bridge.referenceEquals(LaserMan.App.blockImage.get(block), "")) {
                            continue;
                        }
                        context.drawImage(Bridge.merge(new Image(), {
                            src: "Content/" + LaserMan.App.blockImage.get(block)
                        } ), (((((((((((x - LaserMan.App.me.position.x) | 0)) * 32) | 0)) + ((Bridge.Int.div(LaserMan.App.canvas.width, 2)) | 0)) | 0)) + LaserMan.App.me.downPos.x) | 0), (((((((((((y - LaserMan.App.me.position.y) | 0)) * 32) | 0)) + ((Bridge.Int.div(LaserMan.App.canvas.height, 2)) | 0)) | 0)) + LaserMan.App.me.downPos.y) | 0));
                    }
                }
                for (var x1 = 0; x1 < System.Array.getLength(LaserMan.App.lasers, 0); x1 = (x1 + 1) | 0) {
                    for (var y1 = 0; y1 < System.Array.getLength(LaserMan.App.lasers, 1); y1 = (y1 + 1) | 0) {
                        var direction = LaserMan.App.lasers.get([x1, y1]);
                        if (direction !== LaserMan.Direction.None) {
                            if (LaserMan.Vector2.op_Equality(LaserMan.App.me.position, new LaserMan.Vector2("constructor$1", x1, y1))) {
                                LaserMan.App.die();
                            }
                            else  {
                                context.drawImage(Bridge.merge(new Image(), {
                                    src: "Content/laser-" + System.Enum.toString(LaserMan.Direction, direction).toLowerCase() + ".png"
                                } ), (((((((((((x1 - LaserMan.App.me.position.x) | 0)) * 32) | 0)) + ((Bridge.Int.div(LaserMan.App.canvas.width, 2)) | 0)) | 0)) + LaserMan.App.me.downPos.x) | 0), (((((((((((y1 - LaserMan.App.me.position.y) | 0)) * 32) | 0)) + ((Bridge.Int.div(LaserMan.App.canvas.height, 2)) | 0)) | 0)) + LaserMan.App.me.downPos.y) | 0));
                            }
                        }
                    }
                }
                LaserMan.App.me.draw(context);
                if (LaserMan.App.me.downPos.x < 0) {
                    LaserMan.App.me.downPos.x = Bridge.Int.clip32(Math.ceil(LaserMan.App.me.downPos.x * (1.0204081632653062)));
                }
                else  {
                    if (LaserMan.App.me.downPos.x > 0) {
                        LaserMan.App.me.downPos.x = Bridge.Int.clip32(Math.floor(LaserMan.App.me.downPos.x * 0.98));
                    }
                }
                if (LaserMan.App.me.downPos.y < 0) {
                    LaserMan.App.me.downPos.y = Bridge.Int.clip32(Math.ceil(LaserMan.App.me.downPos.y * (1.0204081632653062)));
                }
                else  {
                    if (LaserMan.App.me.downPos.y > 0) {
                        LaserMan.App.me.downPos.y = Bridge.Int.clip32(Math.floor(LaserMan.App.me.downPos.y * 0.98));
                    }
                }
                window.requestAnimationFrame(LaserMan.App.updateAndDraw);
            },
            isSilverBot: function (value) {
                return value >= LaserMan.Block.SilverBotLeftUp && value <= LaserMan.Block.SilverBotRightDown;
            }
        },
        $entryPoint: true
    });
    
    var $_ = {};
    
    Bridge.ns("LaserMan.App", $_);
    
    Bridge.apply($_.LaserMan.App, {
        f1: function (ev) {
            LaserMan.App.playGame();
        },
        f2: function (e) {
            LaserMan.App.loadLevel();
        },
        f3: function (ev) {
            var $t;
            document.body.innerHTML = "";
            document.body.appendChild(($t = Bridge.merge(document.createElement('input'), {
                type: "file"
            } ), LaserMan.App.file = $t, $t));
            document.body.appendChild(Bridge.merge(document.createElement('button'), {
                innerHTML: "Submit",
                onclick: $_.LaserMan.App.f2
            } ));
        }
    });
    
    Bridge.define('LaserMan.Block', {
        statics: {
            Floor: 0,
            Crate: 1,
            StrongCrate: 2,
            WeakCrate: 3,
            Wall: 4,
            LaserLeft: 5,
            LaserRight: 6,
            LaserUp: 7,
            LaserDown: 8,
            StrongLaserLeft: 9,
            StrongLaserRight: 10,
            StrongLaserUp: 11,
            StrongLaserDown: 12,
            WeakLaserLeft: 13,
            WeakLaserRight: 14,
            WeakLaserUp: 15,
            WeakLaserDown: 16,
            Pit: 17,
            Ice: 18,
            Exit: 19,
            SilverBotLeftUp: 20,
            SilverBotRightUp: 21,
            SilverBotLeftDown: 22,
            SilverBotRightDown: 23
        },
        $enum: true
    });
    
    Bridge.define('LaserMan.Direction', {
        statics: {
            None: 0,
            Up: 1,
            Left: 2,
            Right: -2,
            Down: -1,
            UpLeft: 3,
            DownRight: -3,
            UpRight: 4,
            DownLeft: -4
        },
        $enum: true
    });
    
    Bridge.define('LaserMan.Player', {
        direction: -2,
        maze: null,
        config: {
            init: function () {
                this.position = new LaserMan.Vector2("constructor");
                this.downPos = new LaserMan.Vector2("constructor");
            }
        },
        constructor: function () {
            LaserMan.Player.prototype.constructor$1.call(this, null);
    
        },
        constructor$1: function (maze) {
            document.body.onkeydown = Bridge.fn.bind(this, $_.LaserMan.Player.f1);
            this.maze = maze;
        },
        draw: function (context) {
            context.drawImage(Bridge.merge(new Image(), {
                src: "Content/dozerbot_" + String.fromCharCode(String.fromCharCode(System.Enum.toString(LaserMan.Direction, this.direction).charCodeAt(0)).toLowerCase().charCodeAt(0)) + ".png"
            } ), ((Bridge.Int.div(context.canvas.width, 2)) | 0), ((Bridge.Int.div(context.canvas.height, 2)) | 0));
        },
        move: function (direction) {
            var $t;
            var x = { v : this.position.x };
            var y = { v : this.position.y };
            if (LaserMan.App.move(x, y, System.Array.getLength(this.maze, 0), System.Array.getLength(this.maze, 1), direction)) {
                if (LaserMan.App.canPlayerMoveInto(this.maze.get([x.v, y.v]))) {
                    var block = this.maze.get([x.v, y.v]);
                    if (block === LaserMan.Block.Crate) {
                        LaserMan.App.move(x, y, System.Array.getLength(this.maze, 0), System.Array.getLength(this.maze, 1), direction);
                        if (LaserMan.App.canPlayerMoveInto(this.maze.get([x.v, y.v])) && this.maze.get([x.v, y.v]) !== LaserMan.Block.Pit && this.maze.get([x.v, y.v]) !== LaserMan.Block.Crate) {
                            this.maze.set([x.v, y.v], LaserMan.Block.Crate);
                            LaserMan.App.move(x, y, System.Array.getLength(this.maze, 0), System.Array.getLength(this.maze, 1), LaserMan.App.reverse(direction));
                            this.maze.set([x.v, y.v], LaserMan.Block.Floor);
                            LaserMan.App.reloadState();
                        }
                        else  {
                            return;
                        }
                    }
                    else  {
                        if (LaserMan.App.isSilverBot(block)) {
                            var leftUpX = { v : x.v };
                            var leftUpY = { v : y.v };
                            switch (block) {
                                case LaserMan.Block.SilverBotRightUp: 
                                    leftUpX.v = (leftUpX.v - 1) | 0;
                                    break;
                                case LaserMan.Block.SilverBotLeftDown: 
                                    leftUpY.v = (leftUpY.v - 1) | 0;
                                    break;
                                case LaserMan.Block.SilverBotRightDown: 
                                    leftUpX.v = (leftUpX.v - 1) | 0;
                                    leftUpY.v = (leftUpY.v - 1) | 0;
                                    break;
                            }
                            var oldX = leftUpX.v;
                            var oldY = leftUpY.v;
                            if (!LaserMan.App.move(leftUpX, leftUpY, System.Array.getLength(this.maze, 0), System.Array.getLength(this.maze, 1), direction)) {
                                return;
                            }
                            var moveInto = [this.maze.get([leftUpX.v, leftUpY.v]), this.maze.get([((leftUpX.v + 1) | 0), leftUpY.v]), this.maze.get([leftUpX.v, ((leftUpY.v + 1) | 0)]), this.maze.get([((leftUpX.v + 1) | 0), ((leftUpY.v + 1) | 0)])];
                            $t = Bridge.getEnumerator(moveInto);
                            while ($t.moveNext()) {
                                var blockItem = $t.getCurrent();
                                if (!LaserMan.App.canPlayerMoveInto(blockItem) || blockItem === LaserMan.Block.Crate || blockItem === LaserMan.Block.Pit) {
                                    return;
                                }
                            }
                            this.maze.set([oldX, oldY], LaserMan.Block.Floor);
                            this.maze.set([((oldX + 1) | 0), oldY], LaserMan.Block.Floor);
                            this.maze.set([oldX, ((oldY + 1) | 0)], LaserMan.Block.Floor);
                            this.maze.set([((oldX + 1) | 0), ((oldY + 1) | 0)], LaserMan.Block.Floor);
                            this.maze.set([leftUpX.v, leftUpY.v], LaserMan.Block.SilverBotLeftUp);
                            this.maze.set([((leftUpX.v + 1) | 0), leftUpY.v], LaserMan.Block.SilverBotRightUp);
                            this.maze.set([leftUpX.v, ((leftUpY.v + 1) | 0)], LaserMan.Block.SilverBotLeftDown);
                            this.maze.set([((leftUpX.v + 1) | 0), ((leftUpY.v + 1) | 0)], LaserMan.Block.SilverBotRightDown);
                            LaserMan.App.reloadState();
                        }
                        else  {
                            if (block === LaserMan.Block.Pit) {
                                LaserMan.App.die();
                                return;
                            }
                        }
                    }
                    this.position = new LaserMan.Vector2("constructor$1", x.v, y.v);
                    var downX = { v : 0 };
                    var downY = { v : 0 };
                    for (var n = 0; n < 31; n = (n + 1) | 0) {
                        LaserMan.App.move(downX, downY, 32, 32, direction);
                    }
                    this.downPos = new LaserMan.Vector2("constructor$1", downX.v, downY.v);
                    this.direction = direction;
                }
            }
        }
    });
    
    Bridge.ns("LaserMan.Player", $_);
    
    Bridge.apply($_.LaserMan.Player, {
        f1: function (ev) {
            switch (ev.keyCode) {
                case 38: 
                    this.move(LaserMan.Direction.Up);
                    return;
                case 40: 
                    this.move(LaserMan.Direction.Down);
                    return;
                case 39: 
                    this.move(LaserMan.Direction.Right);
                    return;
                case 37: 
                    this.move(LaserMan.Direction.Left);
                    return;
            }
        }
    });
    
    Bridge.define('LaserMan.SilverBot', {
        direction: 0,
        config: {
            init: function () {
                this.position = new LaserMan.Vector2("constructor");
            }
        }
    });
    
    Bridge.define('LaserMan.Vector2', {
        statics: {
            op_Equality: function (a, b) {
                return a.x === b.x && a.y === b.y;
            },
            op_Inequality: function (a, b) {
                return a.x !== b.x || a.y !== b.y;
            },
            getDefaultValue: function () { return new LaserMan.Vector2(); }
        },
        x: 0,
        y: 0,
        constructor$1: function (X, Y) {
            this.x = X;
            this.y = Y;
        },
        constructor: function () {
        },
        $struct: true,
        getHashCode: function () {
            var hash = 17;
            hash = hash * 23 + -532204144;
            hash = hash * 23 + (this.x == null ? 0 : Bridge.getHashCode(this.x));
            hash = hash * 23 + (this.y == null ? 0 : Bridge.getHashCode(this.y));
            return hash;
        },
        equals: function (o) {
            if (!Bridge.is(o, LaserMan.Vector2)) {
                return false;
            }
            return Bridge.equals(this.x, o.x) && Bridge.equals(this.y, o.y);
        },
        $clone: function (to) {
            var s = to || new LaserMan.Vector2();
            s.x = this.x;
            s.y = this.y;
            return s;
        }
    });
    
    Bridge.define('LaserMan.Weakness', {
        statics: {
            Weak: 0,
            Normal: 1,
            Strong: 2
        },
        $enum: true
    });
    
    Bridge.init();
})(this);
