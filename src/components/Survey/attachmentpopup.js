import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Popover from '@material-ui/core/Popover';
import Typography from '@material-ui/core/Typography';
import Button from '@material-ui/core/Button';
import List from '@material-ui/core/List';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import CameraAltIcon from '@material-ui/icons/CameraAlt';
import WallpaperIcon from '@material-ui/icons/Wallpaper';
import VideoCallIcon from '@material-ui/icons/VideoCall';
import MicIcon from '@material-ui/icons/Mic';

import AttachmentIcon from '@material-ui/icons/Attachment';

const useStyles = makeStyles((theme) => ({
  typography: {
    padding: theme.spacing(0),
  },
}));

export default function SimplePopover() {
  const classes = useStyles();
  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;

  return (
    <div>
      <Button aria-describedby={id} className="text-capitalize" variant="contained" onClick={handleClick} startIcon={<AttachmentIcon />}>
        Attachment
      </Button>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
      >
        <Typography className={classes.typography}>
        <List component="nav" aria-label="main mailbox folders">
        <ListItem button>
          <ListItemIcon>
            <CameraAltIcon />
          </ListItemIcon>
          <ListItemText primary="Camera" />
        </ListItem>
        <ListItem button>
          <ListItemIcon>
            <WallpaperIcon />
          </ListItemIcon>
          <ListItemText primary="Image" />
        </ListItem>
        <ListItem button>
          <ListItemIcon>
            <VideoCallIcon />
          </ListItemIcon>
          <ListItemText primary="Video" />
        </ListItem>
        <ListItem button>
          <ListItemIcon>
            <MicIcon />
          </ListItemIcon>
          <ListItemText primary="Audio" />
        </ListItem>
      </List>
        </Typography>
      </Popover>
    </div>
  );
}
